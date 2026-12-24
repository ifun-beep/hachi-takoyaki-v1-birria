import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { paintInside } from './inside.js';
import { rng, clamp, lerp, smooth, reduced } from './util.js';

const TAU = Math.PI * 2;

/* ---------- noise ---------- */
const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - xi), v = f(y - yi), w = f(z - zi);
  const h = (a, b, c) => hash(xi + a, yi + b, zi + c);
  return lerp(
    lerp(lerp(h(0, 0, 0), h(1, 0, 0), u), lerp(h(0, 1, 0), h(1, 1, 0), u), v),
    lerp(lerp(h(0, 0, 1), h(1, 0, 1), u), lerp(h(0, 1, 1), h(1, 1, 1), u), v),
    w
  );
}
const fbm = (x, y, z) => noise(x, y, z) * 0.55 + noise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + noise(x * 4.3, y * 4.3, z * 4.3) * 0.15;

/** Radius of the crust in a direction. Every layer sits on this. */
const crust = (x, y, z, s) => 1 + (fbm(x * 2 + s * 9, y * 2, z * 2 + s * 5) - 0.5) * 0.13;

/* ---------- geometry ---------- */
function grid(cols, rows, fn, closed) {
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const r = fn(i / cols, j / rows);
      pos.push(r[0], r[1], r[2]);
      if (r[3]) col.push(r[3].r, r[3].g, r[3].b);
    }
  const w = cols + 1;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closed) {
    // average normals across the wrap so there is no visible seam
    const n = g.attributes.normal;
    for (let j = 0; j <= rows; j++) {
      const a = j * w, b = a + cols;
      const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
}

const C_PALE = new THREE.Color('#F0B04E');
const C_GOLD = new THREE.Color('#D27F24');
const C_DARK = new THREE.Color('#8A3F10');

function crustGeo(s, half) {
  const p0 = half ? Math.PI : 0;
  const pl = half ? Math.PI : TAU;
  return grid(half ? 48 : 80, 52, (u, v) => {
    const ph = p0 + u * pl, th = Math.max(0.0001, v * Math.PI);
    const x = Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th);
    const r = crust(x, y, z, s);
    const n = fbm(x * 3 + s * 3, y * 3 + 7, z * 3);
    const c = C_PALE.clone().lerp(C_GOLD, smooth(0.28, 0.52, n)).lerp(C_DARK, smooth(0.52, 0.76, n) * 0.85);
    return [x * r, y * r, z * r, c];
  }, !half);
}

function capGeo(s, { edge, amp, thick }, half) {
  const p0 = half ? Math.PI : 0;
  const pl = half ? Math.PI : TAU;
  return grid(half ? 48 : 84, 26, (u, v) => {
    const ph = p0 + u * pl;
    const cx = Math.cos(ph), cz = Math.sin(ph);
    const e = edge + amp * (noise(cx * 2.4 + s * 11, cz * 2.4 + 3, s * 7) * 2 - 1);
    const th = Math.max(0.0001, v * e);
    const x = cx * Math.sin(th), y = Math.cos(th), z = cz * Math.sin(th);
    const r = crust(x, y, z, s) + lerp(thick, -0.02, Math.pow(v, 9));
    return [x * r, y * r, z * r];
  }, !half);
}

function mayoGeo(s, half) {
  const pts = [];
  const N = 150;
  const passes = half ? 6 : 7;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let x = lerp(-0.74, 0.74, t);
    let z = Math.sin(t * passes * Math.PI + s) * Math.sqrt(0.84 * 0.84 - x * x) * 0.97;
    if (half) z = -Math.abs(z) * 0.74 - 0.17;
    x += (noise(t * 9, s * 5, 1) - 0.5) * 0.06;
    const y = Math.sqrt(Math.max(0.02, 1 - x * x - z * z));
    const ends = Math.min(smooth(0, 0.03, t), smooth(1, 0.97, t));
    const r = crust(x, y, z, s) + lerp(-0.08, 0.085, ends);
    pts.push(new THREE.Vector3(x * r, y * r, z * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.055, 8, false);
}

function aonoriGeo(s, half) {
  const rand = rng(40 + s * 7);
  const pos = [];
  const d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < 95; i++) {
    const th = Math.sqrt(rand()) * 1.02, ph = rand() * TAU;
    d.set(Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
    if (half) d.z = -Math.abs(d.z);
    const r = crust(d.x, d.y, d.z, s) + 0.065 + rand() * 0.06;
    a.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).cross(d).normalize();
    b.copy(d).cross(a).addScaledVector(d, (rand() - 0.5) * 0.8);
    const k = 0.026 + rand() * 0.034;
    const c = d.clone().multiplyScalar(r);
    const p = (m, n) => pos.push(c.x + a.x * k * m + b.x * k * n, c.y + a.y * k * m + b.y * k * n, c.z + a.z * k * m + b.z * k * n);
    p(-1.4, -0.7); p(1.2, -0.9); p(0.4, 0.9);
    p(-1.4, -0.7); p(0.4, 0.9); p(-0.9, 0.8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function bonitoGeo(s) {
  const rand = rng(90 + s * 13);
  const pos = [], col = [], tip = [], phase = [], idx = [];
  const base = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3(), nor = new THREE.Vector3();
  const ca = new THREE.Color('#F7CFAE'), cb = new THREE.Color('#C06B3E');
  const SEG = 9, W = 3;
  for (let f = 0; f < 7; f++) {
    const th = 0.1 + rand() * 0.62, ph = (f / 7) * TAU + rand() * 0.6;
    base.set(Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
    up.copy(base).add(new THREE.Vector3((rand() - 0.5) * 1.5, 0.35, (rand() - 0.5) * 1.5)).normalize();
    side.set(rand() - 0.5, rand() * 0.4, rand() - 0.5).cross(up).normalize();
    nor.copy(up).cross(side);
    base.multiplyScalar(1.05);
    const h = 0.34 + rand() * 0.3, w = 0.1 + rand() * 0.11, curl = (rand() - 0.5) * 1.1, pz = rand() * TAU;
    const start = pos.length / 3;
    for (let j = 0; j <= SEG; j++)
      for (let i = 0; i <= W; i++) {
        const t = j / SEG, u = i / W - 0.5;
        const taper = 0.45 + Math.sin(Math.min(1, t * 1.1) * Math.PI) * 0.75;
        const ripple = Math.sin(t * 7 + pz) * 0.045 + curl * t * t * 0.5 + u * u * 0.3;
        const p = base.clone()
          .addScaledVector(up, h * t)
          .addScaledVector(side, w * u * taper * 2)
          .addScaledVector(nor, ripple);
        pos.push(p.x, p.y, p.z);
        const c = ca.clone().lerp(cb, clamp(Math.abs(u) * 1.3 + rand() * 0.25));
        col.push(c.r, c.g, c.b);
        tip.push(t);
        phase.push(pz);
      }
    for (let j = 0; j < SEG; j++)
      for (let i = 0; i < W; i++) {
        const a = start + j * (W + 1) + i, b = a + 1, c = a + W + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
  g.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function faceGeo(s) {
  const pos = [0, 0, 0], uv = [0.5, 0.5], idx = [];
  const N = 96;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, x = Math.cos(a), y = Math.sin(a);
    const r = crust(x, y, 0, s);
    pos.push(x * r, y * r, 0);
    uv.push(0.5 + x * 0.485, 0.5 + y * 0.485);
    if (i < N) idx.push(0, i + 1, i + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Folded paper boat: a rounded rectangle with flared walls and raised ends */
function boatRing(t, a, b) {
  const e = 0.4;
  const c = Math.cos(t), s = Math.sin(t);
  return [a * Math.sign(c) * Math.abs(c) ** e, b * Math.sign(s) * Math.abs(s) ** e];
}
function boatParts(a, b, lift) {
  const top = (x) => 0.92 + lift * Math.pow(Math.abs(x) / a, 6);
  const wall = grid(160, 8, (u, v) => {
    if (v === 0) return [0, 0, 0];
    const k = (v - 0.125) / 0.875;
    const [x, z] = boatRing(u * TAU, a, b);
    const f = lerp(0.9, 1.06, k);
    return [x * f, top(x) * k, z * f];
  }, false);
  const pts = Array.from({ length: 160 }, (_, i) => {
    const [x, z] = boatRing((i / 160) * TAU, a, b);
    return new THREE.Vector3(x * 1.06, top(x), z * 1.06);
  });
  const lip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 320, 0.055, 6, true);
  return { wall, lip };
}

/** Same buffers, separate draw range, so each ball can be drizzled in turn */
function shell(src) {
  const g = new THREE.BufferGeometry();
  g.setIndex(src.index);
  for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
  return g;
}

const bounce = (t) => {
  const n = 7.5625, d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};

const LAYOUT = { 4: [2, 2, 1.05], 6: [3, 2, 1.12], 8: [4, 2, 1.25], 32: [8, 4, 2.7] };
const ELEV = 0.68;
const SIN = Math.sin(ELEV), COS = Math.cos(ELEV);

/* ---------- the stage ---------- */
export function createStage(canvas) {
  const host = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);

  const key = new THREE.DirectionalLight('#FFE6BF', 3.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#FFB37A', 2);
  rim.position.set(8, 5, -9);
  scene.add(key, rim);

  const mats = {
    crust: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.56, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    glaze: new THREE.MeshPhysicalMaterial({ color: '#702609', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 }),
    cheese: new THREE.MeshPhysicalMaterial({ color: '#FFAE1A', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    mayo: new THREE.MeshPhysicalMaterial({ color: '#FFF4D2', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    aonori: new THREE.MeshStandardMaterial({ color: '#5FA53C', roughness: 0.9, side: THREE.DoubleSide }),
    bonito: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }),
    boat: new THREE.MeshStandardMaterial({ color: '#2A2223', roughness: 0.75, side: THREE.DoubleSide }),
    lip: new THREE.MeshStandardMaterial({ color: '#C4142E', roughness: 0.6 }),
  };
  const time = { value: 0 };
  mats.bonito.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nattribute float aTip;\nattribute float aPhase;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float ph = aPhase + modelMatrix[3].x * 2.1 + modelMatrix[3].z;
         transformed.x += sin(uTime * 2.7 + ph + aTip * 2.6) * aTip * 0.12;
         transformed.z += cos(uTime * 2.1 + ph * 1.3 + aTip * 3.1) * aTip * 0.10;`
      );
  };

  const GLAZE = { edge: 1.12, amp: 0.3, thick: 0.045 };
  const CHEESE = { edge: 0.72, amp: 0.34, thick: 0.078 };
  const variants = [0, 1, 2].map((s) => ({
    crust: crustGeo(s), glaze: capGeo(s, GLAZE), cheese: capGeo(s + 5, CHEESE),
    mayo: mayoGeo(s), aonori: aonoriGeo(s), bonito: bonitoGeo(s),
  }));

  const mesh = (geo, mat, parent, cast) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = !!cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const table = new THREE.Group();
  scene.add(table);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.4 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  /* pool of balls */
  const pool = [];
  function ballAt(i) {
    if (pool[i]) return pool[i];
    const rand = rng(i + 3);
    const v = variants[i % 3];
    const g = new THREE.Group();
    const spin = new THREE.Group();
    spin.rotation.y = (rand() - 0.5) * 1.6;
    g.add(spin);
    const b = {
      g,
      crust: mesh(v.crust, mats.crust, spin, true),
      glaze: mesh(v.glaze, mats.glaze, spin),
      cheese: mesh(v.cheese, mats.cheese, spin),
      mayo: mesh(shell(v.mayo), mats.mayo, spin),
      aonori: mesh(v.aonori, mats.aonori, spin),
      bonito: mesh(v.bonito, mats.bonito, spin),
      born: 0, squeeze: 0,
    };
    b.crust.rotation.y = 0;
    table.add(g);
    return (pool[i] = b);
  }

  /* the one you cut open */
  const cut = new THREE.Group();
  const texCanvas = document.createElement('canvas');
  texCanvas.width = texCanvas.height = 768;
  const tex = new THREE.CanvasTexture(texCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, color: '#A89E92', roughness: 0.85, envMapIntensity: 0.5 });
  const halfGeo = {
    crust: crustGeo(1, true), glaze: capGeo(1, GLAZE, true), cheese: capGeo(1, CHEESE, true),
    mayo: mayoGeo(1, true), aonori: aonoriGeo(1, true), face: faceGeo(1),
  };
  const halves = [0, 1].map(() => {
    const g = new THREE.Group();
    const h = {
      g,
      crust: mesh(halfGeo.crust, mats.crust, g, true),
      glaze: mesh(halfGeo.glaze, mats.glaze, g),
      cheese: mesh(halfGeo.cheese, mats.cheese, g),
      mayo: mesh(halfGeo.mayo, mats.mayo, g),
      aonori: mesh(halfGeo.aonori, mats.aonori, g),
      face: mesh(halfGeo.face, faceMat, g),
    };
    cut.add(g);
    return h;
  });
  cut.visible = false;
  scene.add(cut);

  /* steam: three different soft wisps shared by a handful of sprites */
  const wisp = (turns, sway, phase) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const w = c.getContext('2d');
    for (let i = 0; i < 80; i++) {
      const u = i / 79;
      const x = 64 + Math.sin(u * turns + phase) * sway * (0.25 + u);
      const y = 222 - u * 180;
      const r = 12 + u * 26;
      const g = w.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.12 * Math.sin(u * Math.PI)})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      w.fillStyle = g;
      w.fillRect(0, 0, 128, 256);
    }
    return new THREE.CanvasTexture(c);
  };
  const wisps = reduced ? [] : [wisp(4.2, 16, 0), wisp(5.4, 13, 2.6), wisp(3.1, 20, 4.4)];
  const steam = reduced ? [] : Array.from({ length: 12 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wisps[i % 3], transparent: true, depthWrite: false, opacity: 0 }));
    // spread evenly along the boat, in an order that never rises in a row
    s.userData = { o: i / 12, x: ((i * 0.618 + 0.2) % 1) * 2 - 1, z: hash(i, 2, 5) * 2 - 1, tilt: hash(i, 4, 9) - 0.5, speed: 0.12 + hash(i, 7, 3) * 0.05 };
    scene.add(s);
    return s;
  });

  /* ---- state ---- */
  const S = { size: 0, open: false, tops: {}, a: 4, b: 2, scale: 1.2, front: 0 };
  let boat, lip;
  let openT = 0, rot = -0.42, vel = 0, dragX = null, now = 0;
  const HOME = -0.42;
  let aim = null; // an angle to glide to, set by reset and the arrow keys
  let dist = 0, midY = 1;
  const topT = { bonito: 0, aonori: 0, cheese: 0 };
  const topAt = { bonito: 0, aonori: 0, cheese: 0 };
  let cutSqueeze = -9;
  const SWEEP = 0.38;
  const clock = () => performance.now() / 1000;
  const gap = () => (S.size === 32 ? 0.018 : 0.05);

  /** Ball lands, then mayo, then toppings */
  function land(b, i) {
    b.born = reduced ? -9 : clock() + i * (S.size === 32 ? 0.022 : 0.07);
    b.squeeze = reduced ? -9 : b.born + 0.65;
  }
  /** Drop a topping on from above with a little spring */
  function settle(m, name, start, t) {
    const q = reduced ? 1 : clamp((t - start) / 0.5);
    m.visible = topT[name] > 0.02 && q > 0;
    m.position.y = (1 - bounce(q)) * 1.4;
    m.scale.setScalar(Math.max(0.001, topT[name] * (1 + Math.sin(q * Math.PI * 2.5) * 0.12 * (1 - q))));
  }

  function setSize(n) {
    if (n === S.size) return;
    S.size = n;
    const [cols, rows, scale] = LAYOUT[n];
    S.a = cols + 0.42;
    S.b = rows + 0.42;
    S.scale = scale;
    S.front = (rows - 1) * cols + (cols >> 1);
    if (boat) {
      table.remove(boat, lip);
      boat.geometry.dispose();
      lip.geometry.dispose();
    }
    const parts = boatParts(S.a, S.b, n === 32 ? 0 : 0.42);
    boat = mesh(parts.wall, mats.boat, table, true);
    lip = mesh(parts.lip, mats.lip, table);
    for (let i = 0; i < Math.max(n, pool.length); i++) {
      if (i >= n) {
        if (pool[i]) pool[i].g.visible = false;
        continue;
      }
      const b = ballAt(i);
      b.g.position.set(((i % cols) - (cols - 1) / 2) * 2, 1, (Math.floor(i / cols) - (rows - 1) / 2) * 2);
      b.g.visible = true;
      land(b, i);
    }
    const e = S.a + 3;
    key.position.set(-e * 0.95, e * 1.15 + 3, e * 0.4); // low and raking, so each ball has a lit and a shaded side
    Object.assign(key.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 0.5, far: e * 5 + 10 });
    key.shadow.camera.updateProjectionMatrix();
  }

  function setSauce(hex) {
    mats.mayo.color.set(hex);
    if (reduced) return;
    const t = clock();
    cutSqueeze = t;
    pool.forEach((b, i) => (b.squeeze = Math.max(t + (i % S.size) * gap(), b.born + 0.65)));
  }

  function setFilling(id) {
    paintInside(texCanvas, id);
    tex.needsUpdate = true;
  }

  /* ---- drag, arrow keys, double tap ---- */
  const spun = () => host.classList.add('spun'); // fades the "drag to spin" cue
  const glide = (to) => {
    vel = 0;
    if (reduced) rot = to;
    else aim = to;
  };
  // go home the short way round, however many turns have been made
  const reset = () => glide(HOME + Math.round((rot - HOME) / TAU) * TAU);

  let travel = 0, lastTap = 0;
  canvas.addEventListener('pointerdown', (e) => {
    dragX = e.clientX;
    travel = 0;
    vel = 0;
    aim = null;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    travel += Math.abs(dx);
    if (travel > 6) spun();
    vel = dx * 0.008;
    rot += vel;
    dragX = e.clientX;
  });
  canvas.addEventListener('pointerup', (e) => {
    dragX = null;
    if (travel > 6) return;
    // timed by hand because dblclick is unreliable on touch screens
    const double = e.timeStamp - lastTap < 350;
    lastTap = double ? 0 : e.timeStamp;
    if (double) reset();
  });
  canvas.addEventListener('pointercancel', () => (dragX = null));
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      glide((aim ?? rot) + (e.key === 'ArrowRight' ? 0.4 : -0.4));
      spun();
    } else if (e.key === 'Home') reset();
    else return;
    e.preventDefault();
  });

  /* ---- sizing ---- */
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dist = 0; // refit straight away
  }
  new ResizeObserver(resize).observe(host);

  const from = new THREE.Vector3();
  function frame(ms) {
    const t = ms / 1000;
    const dt = Math.min(0.05, Math.max(0.001, t - now));
    now = t;
    time.value = reduced ? 0 : t;
    const ease = 1 - Math.exp(-dt * 6);

    if (aim !== null) {
      rot = lerp(rot, aim, ease);
      if (Math.abs(aim - rot) < 0.001) aim = null;
    } else if (dragX === null) {
      rot += vel;
      vel *= Math.exp(-dt * 4);
    }
    table.rotation.y = rot + (reduced ? 0 : Math.sin(t * 0.45) * 0.09);

    for (const k in topT) topT[k] = S.tops[k] ? 1 : reduced ? 0 : lerp(topT[k], 0, 1 - Math.exp(-dt * 16));
    openT = reduced ? +S.open : lerp(openT, S.open ? 1 : 0, 1 - Math.exp(-dt * 4.5));
    const cutOn = openT > 0.02;

    for (let i = 0; i < S.size; i++) {
      const b = pool[i];
      const k = clamp((t - b.born) / 0.7);
      b.g.visible = k > 0 && !(cutOn && i === S.front);
      b.g.position.y = 1 + (1 - bounce(k)) * 5;
      const geo = b.mayo.geometry;
      const q = clamp((t - b.squeeze) / SWEEP);
      geo.setDrawRange(0, Math.floor((geo.index.count * q) / 48) * 48);
      b.mayo.visible = q > 0;
      for (const name of ['bonito', 'aonori', 'cheese']) {
        settle(b[name], name, Math.max(topAt[name] + i * gap(), b.born + 0.95), t);
      }
    }

    /* open the front ball like a book */
    cut.visible = cutOn;
    if (cutOn) {
      const [cols, rows] = LAYOUT[S.size];
      from.set(((S.front % cols) - (cols - 1) / 2) * 2, 1, (rows - 1)).applyAxisAngle(new THREE.Vector3(0, 1, 0), table.rotation.y);
      const s = lerp(1, S.scale, openT);
      const lift = smooth(0, 0.75, openT), split = smooth(0.3, 1, openT);
      cut.position.set(lerp(from.x, 0, lift), lerp(1, 2.35 + S.scale, lift), lerp(from.z, 0.3, lift));
      cut.scale.setScalar(s);
      cut.rotation.x = -0.5 * lift;
      cut.rotation.z = reduced ? 0 : Math.sin(t * 0.8) * 0.02;
      halves[0].g.position.x = -1.08 * split;
      halves[1].g.position.x = 1.08 * split;
      halves[0].g.rotation.y = 0.24 * split;
      halves[1].g.rotation.y = lerp(Math.PI, -0.24, split);
      const mg = halfGeo.mayo;
      mg.setDrawRange(0, Math.floor((mg.index.count * clamp((t - cutSqueeze) / SWEEP)) / 48) * 48);
      halves.forEach((h) => {
        settle(h.cheese, 'cheese', topAt.cheese, t);
        settle(h.aonori, 'aonori', topAt.aonori, t);
      });
    }

    /* fit the camera to whatever is on the table */
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    // extents allow for the resting turn of the boat and the nearer edge looking larger
    const deep = (S.a * 0.48 + S.b * 0.88) * SIN;
    const lo = -deep * 1.08;
    const hi = Math.max(1.9 * COS + deep * 0.92, lerp(0, (2.45 + S.scale * 2) * COS, openT));
    const half = (hi - lo) / 2;
    const wide = Math.hypot(S.a, S.b) * 1.07 + 0.15; // safe at any angle you drag to
    const want = Math.max((half / tan) * 1.07, (wide / (tan * camera.aspect)) * 1.08);
    const wantY = (hi + lo) / 2 / COS;
    if (!dist) {
      dist = want;
      midY = wantY;
    }
    dist = lerp(dist, want, ease);
    midY = lerp(midY, wantY, ease);
    camera.position.set(0, midY + dist * SIN, dist * COS);
    camera.lookAt(0, midY, 0);

    const big = S.size === 32 ? 1.7 : 1;
    steam.forEach((p) => {
      const d = p.userData;
      const u = (t * d.speed + d.o) % 1;
      p.position.set(d.x * S.a * 0.8 + Math.sin(t * 0.5 + d.o * 9) * 0.25 * u, 2.1 + u * 2.6 * big, d.z * S.b * 0.7);
      p.scale.set((1.2 + u * 1.5) * big, (2.2 + u * 1.7) * big, 1);
      p.material.rotation = d.tilt * 0.5 + Math.sin(t * 0.4 + d.o * 6) * 0.14;
      p.material.opacity = Math.sin(u * Math.PI) * 0.34;
    });

    renderer.render(scene, camera);
  }

  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null), { rootMargin: '120px' }).observe(host);

  now = performance.now() / 1000;
  resize();
  return {
    setSize, setSauce, setFilling,
    setToppings(list) {
      list.forEach((k) => !S.tops[k] && (topAt[k] = clock()));
      S.tops = Object.fromEntries(list.map((k) => [k, true]));
    },
    refill: () => pool.slice(0, S.size).forEach(land),
    setOpen: (v) => (S.open = v),
  };
}
