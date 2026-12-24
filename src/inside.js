import { rng } from './util.js';

/*
 * Paints the cut face of a takoyaki. Used twice: as the texture on the 3D
 * halves, and as the thumbnails in the filling picker, so they always match.
 * Everything is drawn in a -1..1 space.
 */
function blob(ctx, x, y, r, wob, rand, squash = 1) {
  const n = 10;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r * (1 + (rand() - 0.5) * wob);
    return [x + Math.cos(a) * k, y + Math.sin(a) * k * squash];
  });
  ctx.beginPath();
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    if (i === 0) {
      const l = pts[n - 1];
      ctx.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2);
    }
    ctx.quadraticCurveTo(p[0], p[1], mx, my);
  });
  ctx.closePath();
}

const draw = {
  octopus(ctx, x, y, s, a, rand) {
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#8A2A49';
    blob(ctx, 0, 0, s, 0.22, rand, 0.82);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FCE6DD';
    blob(ctx, 0, -s * 0.06, s * 0.78, 0.18, rand, 0.76);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,160,160,.45)';
    blob(ctx, s * 0.1, 0, s * 0.4, 0.4, rand, 0.6);
    ctx.fill();
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = '#F3B5B3';
      ctx.beginPath();
      ctx.arc(i * s * 0.46, s * 0.72 - Math.abs(i) * s * 0.14, s * 0.2, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#A63F5C';
      ctx.beginPath();
      ctx.arc(i * s * 0.46, s * 0.74 - Math.abs(i) * s * 0.14, s * 0.09, 0, 7);
      ctx.fill();
    }
  },
  cheese(ctx, x, y, s, a, rand) {
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#F9A91C';
    blob(ctx, 0, 0, s, 0.5, rand, 0.72);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FFC93F';
    blob(ctx, -s * 0.03, -s * 0.05, s * 0.84, 0.45, rand, 0.68);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,247,205,.85)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.3, -s * 0.24, s * 0.26, s * 0.07, -0.4, 0, 7);
    ctx.fill();
  },
  crab(ctx, x, y, s, a) {
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#FFF1E8';
    ctx.beginPath();
    ctx.roundRect(-s, -s * 0.42, s * 2, s * 0.84, s * 0.22);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#E2382C';
    ctx.beginPath();
    ctx.roundRect(-s, -s * 0.42, s * 2, s * 0.32, [s * 0.22, s * 0.22, s * 0.05, s * 0.05]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,120,100,.5)';
    ctx.lineWidth = 0.012;
    for (let i = 0; i < 4; i++) {
      const yy = s * (0.02 + i * 0.1);
      ctx.beginPath();
      ctx.moveTo(-s * 0.86, yy);
      ctx.quadraticCurveTo(0, yy + s * 0.05, s * 0.86, yy);
      ctx.stroke();
    }
  },
  mushroom(ctx, x, y, s, a) {
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#E6CBA3';
    ctx.strokeStyle = '#7B4C2A';
    ctx.lineWidth = s * 0.13;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.1);
    ctx.bezierCurveTo(-s, -s * 0.95, s, -s * 0.95, s, s * 0.1);
    ctx.quadraticCurveTo(s * 0.6, s * 0.3, s * 0.28, s * 0.14);
    ctx.lineTo(s * 0.24, s * 0.8);
    ctx.quadraticCurveTo(0, s * 0.95, -s * 0.24, s * 0.8);
    ctx.lineTo(-s * 0.28, s * 0.14);
    ctx.quadraticCurveTo(-s * 0.6, s * 0.3, -s, s * 0.1);
    ctx.closePath();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fill();
    ctx.fillStyle = 'rgba(123,76,42,.4)';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.02, s * 0.62, s * 0.08, 0, 0, 7);
    ctx.fill();
  },
  corn(ctx, x, y, s, a) {
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#FFC71F';
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.1, s * 0.4, -s * 0.9, -s, 0, -s * 0.9);
    ctx.bezierCurveTo(s * 0.9, -s, s * 1.1, s * 0.4, 0, s);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,248,190,.9)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.25, -s * 0.35, s * 0.2, s * 0.32, 0.4, 0, 7);
    ctx.fill();
  },
};

const RECIPES = {
  original: [
    ['octopus', -0.3, 0.02, 0.37, -0.4],
    ['octopus', 0.36, 0.24, 0.3, 0.7],
    ['octopus', 0.2, -0.42, 0.24, 2.4],
  ],
  chizuyaki: [
    ['cheese', -0.02, 0.1, 0.66, 0.2],
    ['cheese', 0.26, -0.46, 0.24, -0.4],
    ['cheese', -0.46, -0.36, 0.18, 0.8],
  ],
  kaniyaki: [
    ['crab', -0.16, -0.32, 0.4, -0.35],
    ['crab', 0.14, 0.12, 0.44, 0.22],
    ['crab', -0.2, 0.48, 0.32, -0.2],
  ],
  veggieyaki: [
    ['mushroom', -0.32, -0.16, 0.34, -0.4],
    ['mushroom', 0.36, 0.16, 0.32, 0.5],
    ['mushroom', -0.14, 0.5, 0.22, 2.6],
    ['corn', 0.12, -0.5, 0.13, 0.3], ['corn', 0.36, -0.38, 0.13, 1.3],
    ['corn', 0.02, 0.1, 0.13, 2.2], ['corn', -0.52, 0.34, 0.13, 0.8],
    ['corn', 0.22, 0.58, 0.12, 3.4], ['corn', 0.02, -0.26, 0.11, 4.2],
  ],
  loaded: [
    ['cheese', 0.02, 0.08, 0.58, 0.4],
    ['octopus', -0.36, -0.18, 0.3, -0.5],
    ['crab', 0.26, -0.36, 0.33, 0.35],
    ['mushroom', 0.4, 0.22, 0.26, 0.6],
    ['octopus', -0.12, 0.48, 0.22, 0.4],
    ['corn', -0.02, -0.02, 0.11, 0.3], ['corn', -0.5, 0.28, 0.11, 1.6],
    ['corn', 0.2, 0.58, 0.1, 2.6], ['corn', -0.14, -0.58, 0.11, 0.9],
  ],
};

export function paintInside(canvas, id) {
  const S = canvas.width;
  const ctx = canvas.getContext('2d');
  const rand = rng(id.charCodeAt(0) * 31 + id.length);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, S, S);
  ctx.save();
  ctx.translate(S / 2, S / 2);
  ctx.scale(S / 2, S / 2);

  // crust, then creamy batter
  ctx.fillStyle = '#9A4C16';
  ctx.fillRect(-1, -1, 2, 2);
  ctx.fillStyle = '#D9872F';
  blob(ctx, 0, 0, 0.91, 0.03, rand);
  ctx.fill();
  const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 0.86);
  g.addColorStop(0, '#FDE6B0');
  g.addColorStop(0.75, '#F8D084');
  g.addColorStop(1, '#E5A244');
  ctx.fillStyle = g;
  blob(ctx, 0, 0, 0.85, 0.05, rand);
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    const a = rand() * 7;
    const r = Math.sqrt(rand()) * 0.8;
    ctx.fillStyle = rand() > 0.4 ? 'rgba(217,150,70,.28)' : 'rgba(255,255,245,.55)';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.012 + rand() * 0.03, 0.01 + rand() * 0.018, a, 0, 7);
    ctx.fill();
  }

  for (const [kind, x, y, s, a] of RECIPES[id]) {
    ctx.save();
    ctx.shadowColor = 'rgba(96,40,4,.75)';
    ctx.shadowBlur = S * 0.02;
    ctx.shadowOffsetY = S * 0.008;
    draw[kind](ctx, x, y, s * 1.18, a, rand);
    ctx.restore();
  }

  // red pickled ginger goes in all of them
  ctx.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const a = rand() * 7;
    const r = 0.18 + rand() * 0.52;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const d = rand() * 7;
    const l = 0.09 + rand() * 0.08;
    ctx.strokeStyle = rand() > 0.4 ? '#D3173A' : '#F04A62';
    ctx.lineWidth = 0.042;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(d) * l, y - Math.sin(d) * l);
    ctx.quadraticCurveTo(x + Math.sin(d) * 0.06, y - Math.cos(d) * 0.06, x + Math.cos(d) * l, y + Math.sin(d) * l);
    ctx.stroke();
  }
  ctx.restore();
}
