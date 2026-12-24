import { $, $$, onScroll, pinProgress, smooth, clamp, lerp, rng, reduced, toast, glideTo } from './util.js';
import { FILLINGS, SAUCES, TOPPINGS, CLOUDS, TACOS, TACO_PAIRINGS, drinkTitle } from './data.js';
import { setBox, addToQuote } from './state.js';
import { orderItems } from './order.js';

/*
 * THE DIP
 * Scrolling lowers the taco while consommé rises to meet it. The surface is a row of
 * springs, so the taco, the drips and the pointer all push real waves through it.
 * Letters below the surface change colour: a second copy of the word is clipped to the wave.
 */
const TIP = { x: 0.17, y: 0.95 }; // lowest point of the taco inside the cutout
const REST = -0.05; // spare travel, so a dunk never shows the photo's cropped top edge
const COL = 12;

function initDip() {
  const track = $('#dip');
  const pin = $('#dip-pin');
  const taco = $('#dip-taco');
  const copy = $('#dip-copy');
  const wet = $('#dip-wet');
  const canvas = $('#dip-canvas');
  const ctx = canvas.getContext('2d');
  const words = $$('.dip-word span', pin);
  const narrow = matchMedia('(max-width: 860px)');
  const rand = rng(8);

  let W, H, size, from, to;
  let h = [];
  let v = [];
  let p = reduced ? 1 : 0;
  let level = 0;
  let tipY = 0;
  let wasUnder = false;
  let dunkAt = 0;
  let pending = false;
  let soak = 0;
  let nextDrip = 0;
  let drops = [];

  const bits = Array.from({ length: 34 }, (_, i) => ({
    x: rand(), r: rand(), spin: rand() * 6.3, depth: i % 3 ? rand() * 26 : 6 + rand() * 90, kind: ['oil', 'leaf', 'oil', 'onion'][i % 4],
  }));
  const steam = Array.from({ length: 12 }, () => ({ x: rand(), t: rand(), s: 0.6 + rand() * 0.8 }));
  const puff = document.createElement('canvas');
  puff.width = puff.height = 128;
  const pc = puff.getContext('2d');
  const pg = pc.createRadialGradient(64, 64, 0, 64, 64, 64);
  pg.addColorStop(0, 'rgba(255,250,235,.5)');
  pg.addColorStop(1, 'rgba(255,250,235,0)');
  pc.fillStyle = pg;
  pc.fillRect(0, 0, 128, 128);

  function layout() {
    W = pin.clientWidth;
    H = pin.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // fit the word edge to edge, and trim its line box to the height of the capitals
    const gut = parseFloat(getComputedStyle(copy).left);
    ctx.font = `100px ${getComputedStyle(words[0]).fontFamily}`;
    const m = ctx.measureText('BIRRIA');
    const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const font = Math.min((W - 2 * gut) / ink, (H * 0.36) / m.actualBoundingBoxAscent);
    const cap = m.actualBoundingBoxAscent * font;
    const base = (cap - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) * font) / 2 + m.fontBoundingBoxAscent * font;
    let top = narrow.matches ? copy.offsetTop - 24 - cap : H - Math.max(26, gut * 0.7) - cap;
    const placeWords = (t) => {
      words.forEach((w) => {
        w.style.cssText = `font-size:${font * 100}px;line-height:${cap}px;left:${gut + m.actualBoundingBoxLeft * font}px;top:${t + cap - base}px`;
      });
    };
    placeWords(top);
    if (narrow.matches) {
      const overlap = words[0].getBoundingClientRect().bottom - (copy.getBoundingClientRect().top - 16);
      if (overlap > 0) {
        top -= overlap;
        placeWords(top);
      }
    }

    from = top + cap * 0.86;
    to = top - 24;
    if (!narrow.matches) to = Math.max(to, copy.offsetTop + copy.offsetHeight + 24);
    const reach = TIP.y + REST - 0.1; // the tip rests a tenth of the photo below the surface
    size = Math.min(to / reach, W * (narrow.matches ? 1.02 : 0.5));
    if (narrow.matches || size * reach > copy.offsetTop + copy.offsetHeight + 24) to = size * reach;
    taco.style.width = `${size}px`;

    const n = Math.ceil(W / COL) + 1;
    if (h.length !== n) {
      h = new Array(n).fill(0);
      v = new Array(n).fill(0);
    }
  }

  const push = (x, force, spread = 3) => {
    const c = Math.round(x / COL);
    for (let i = -spread; i <= spread; i++) if (v[c + i] !== undefined) v[c + i] += force * (1 - Math.abs(i) / (spread + 1));
  };
  const surface = (i, t) => level + h[i] + Math.sin(i * 0.16 + t * 1.3) * 4 + Math.sin(i * 0.07 - t * 0.9) * 5;
  const at = (x, t) => surface(clamp(Math.round(x / COL), 0, h.length - 1), t);

  /** Down, up high enough to drip, then back to rest */
  function dunkOffset(now) {
    const t = (now - dunkAt) / 1900;
    if (!dunkAt || t >= 1) return 0;
    if (t < 0.16) return smooth(0, 0.16, t);
    return t < 0.45 ? lerp(1, -3, smooth(0.16, 0.45, t)) : lerp(-3, 0, smooth(0.68, 1, t));
  }

  function step(now, t) {
    const tipX = W - size * (1 - TIP.x);
    level = lerp(from, to, smooth(0.08, 0.7, p));
    const y = Math.min(0, lerp(-0.2, REST, smooth(0, 0.5, p)) + dunkOffset(now) * -REST) * size;
    taco.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    const was = tipY;
    tipY = y + TIP.y * size;
    const line = at(tipX, t);
    const under = tipY > line + 8;
    const speed = clamp(tipY - was, -26, 26);
    if (under) push(tipX + 40, speed * 0.32, 6);
    if (under !== wasUnder && Math.abs(speed) > 0.6) {
      const n = 6 + Math.round(Math.abs(speed));
      for (let i = 0; i < n && drops.length < 70; i++)
        drops.push({ x: tipX + 40 + (Math.random() - 0.5) * 90, y: line, vx: (Math.random() - 0.5) * 7, vy: -3 - Math.random() * (4 + Math.abs(speed) * 0.4), r: 2 + Math.random() * 5 });
    }
    wasUnder = under;
    if (under && soak < 1) {
      soak = Math.min(1, soak + 0.04);
      taco.style.setProperty('--soak', soak.toFixed(2));
    }
    if (!under && soak > 0.5 && now > nextDrip && tipY > 0) {
      nextDrip = now + 170 + Math.random() * 260;
      drops.push({ x: tipX + (Math.random() - 0.3) * size * 0.1, y: tipY - 6, vx: 0, vy: 1, r: 3 + Math.random() * 3 });
    }

    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < h.length; i++) {
        const l = h[i - 1] ?? h[i];
        const r = h[i + 1] ?? h[i];
        v[i] = (v[i] + (l + r - 2 * h[i]) * 0.22 - h[i] * 0.012) * 0.982;
      }
      for (let i = 0; i < h.length; i++) h[i] = clamp(h[i] + v[i], -70, 70);
    }
    drops = drops.filter((d) => {
      d.vy += 0.42;
      d.x += d.vx;
      d.y += d.vy;
      if (d.vy > 0 && d.y > at(d.x, t)) {
        push(d.x, Math.min(3, d.r * 0.35), 1);
        return false;
      }
      return true;
    });
  }

  function trace(t, dy = 0) {
    ctx.beginPath();
    ctx.moveTo(0, surface(0, t) + dy);
    for (let i = 1; i < h.length; i++) ctx.lineTo(i * COL, surface(i, t) + dy);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const s of steam) {
      const k = (s.t + t * 0.07 * s.s) % 1;
      const r = (90 + k * 150) * s.s;
      const x = s.x * W + Math.sin(t * 0.5 + s.t * 9) * 26;
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.75;
      ctx.drawImage(puff, x - r / 2, level - k * H * 0.42 - r / 2, r, r * 1.35);
    }
    ctx.globalAlpha = 1;

    trace(t);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, level - 10, 0, H);
    g.addColorStop(0, 'rgba(214,88,22,.9)');
    g.addColorStop(Math.min(0.4, 60 / (H - level + 10)), 'rgba(168,52,14,.93)');
    g.addColorStop(1, '#6E1A08');
    ctx.fillStyle = g;
    ctx.fill();

    // the film of chili oil on top
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(244,122,28,.9)';
    trace(t, 4);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,226,150,.85)';
    trace(t);
    ctx.stroke();

    for (const b of bits) {
      const x = ((b.x + t * 0.004 * (b.r - 0.5)) % 1 + 1) % 1 * W;
      const y = at(x, t) + b.depth * (narrow.matches ? 0.16 : 1) + 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(b.spin + Math.sin(t * 0.6 + b.spin) * 0.3);
      if (b.kind === 'oil') {
        ctx.fillStyle = 'rgba(255,150,40,.55)';
        ctx.beginPath();
        ctx.arc(0, 0, 3 + b.r * 8, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,232,170,.8)';
        ctx.beginPath();
        ctx.arc(-1 - b.r * 2, -1 - b.r * 2, 1 + b.r * 1.4, 0, 6.3);
        ctx.fill();
      } else if (b.kind === 'leaf') {
        ctx.fillStyle = b.r > 0.5 ? '#4F8A33' : '#2F6B2C';
        const s = 5 + b.r * 6;
        ctx.beginPath();
        for (const a of [-0.9, 0, 0.9]) ctx.ellipse(Math.sin(a) * s, -Math.cos(a) * s, s * 0.5, s * 0.85, a, 0, 6.3);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,240,214,.88)';
        const s = 7 + b.r * 6;
        ctx.beginPath();
        ctx.roundRect(-s / 2, -s / 2, s, s * 0.8, 2.5);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const d of drops) {
      ctx.fillStyle = '#B23C10';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r, d.r * (1 + Math.min(0.7, Math.abs(d.vy) * 0.05)), 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,214,140,.8)';
      ctx.beginPath();
      ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.25, 0, 6.3);
      ctx.fill();
    }

    let poly = '';
    for (let i = 0; i < h.length; i += 2) poly += `${i * COL}px ${surface(i, t).toFixed(1)}px,`;
    wet.style.clipPath = `polygon(${poly}${W + COL}px ${surface(h.length - 1, t).toFixed(1)}px,${W + COL}px ${H}px,0 ${H}px)`;
  }

  layout();
  const still = () => {
    level = to;
    taco.style.transform = `translate3d(0,${REST * size}px,0)`;
    taco.style.setProperty('--soak', 1);
    draw(0);
  };

  let live = false;
  let last = 0;
  let owed = 0;
  function frame(now) {
    if (!live) return;
    // fixed steps, so the waves move at the same speed on any screen
    owed = Math.min(owed + now - last, 50);
    last = now;
    while (owed >= 16) {
      step(now, now / 1000);
      owed -= 16;
    }
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  const relayout = () => {
    layout();
    if (reduced) still();
  };
  new ResizeObserver(relayout).observe(pin);
  new ResizeObserver(relayout).observe(copy);
  document.fonts?.load('100px "Dela Gothic One"', 'BIRRIA').then(relayout, () => {});

  $('#dip-order').addEventListener('click', () => orderItems({ title: TACOS }, 'Tacos added to your order'));
  if (reduced) return still();

  onScroll(() => {
    p = pinProgress(track);
    if (pending && p > 0.68) {
      pending = false;
      dunkAt = performance.now();
    }
  });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === live) return;
    live = e.isIntersecting;
    last = performance.now();
    if (live) requestAnimationFrame(frame);
  }).observe(pin);

  const dunk = () => {
    if (p > 0.68) {
      if (performance.now() - dunkAt > 1200) dunkAt = performance.now();
      return;
    }
    pending = true;
    const top = track.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (track.offsetHeight - innerHeight) * 0.8, behavior: 'smooth' });
  };
  $('#dip-dunk').addEventListener('click', dunk);
  taco.addEventListener('click', dunk);

  let px = 0;
  let py = 0;
  pin.addEventListener('pointermove', (e) => {
    const r = pin.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const gap = Math.abs(y - at(x, performance.now() / 1000));
    if (gap < 90) push(x, clamp((y - py) * 0.09 + Math.abs(x - px) * 0.03, -3, 3), 2);
    px = x;
    py = y;
  });
}

/*
 * DINNER IN THREE WELLS
 * Tacos are always in the first well. Picking a side turns its well over, like the hero pan.
 */
function initMeal() {
  const byId = (list, id) => list.find((x) => x.id === id);
  const pick = { qty: 1, tako: 'original', drink: 1 };
  const wells = $$('.m-well', $('#meal-pan'));
  const turnTo = (well, html, instant) => {
    const turn = $('.m-turn', well);
    const n = +(well.dataset.n || 0) + (instant ? 0 : 1);
    well.dataset.n = n;
    turn.children[n % 2].innerHTML = html;
    turn.style.transform = `rotateX(${n * 180}deg)`;
  };
  const photo = (img, cls) => (img ? `<img src="${img}" alt="" class="${cls}" loading="lazy" />` : '');

  const chips = (name, list) => list.map(([value, label]) => `
    <label class="m-chip"><input type="radio" name="${name}" value="${value}" /><span>${label}</span></label>`).join('');
  $('#meal-tako').innerHTML = chips('meal-tako', [...FILLINGS.map((f) => [f.id, f.name.replace(' Takoyaki', '')]), ['none', 'No takoyaki']]);
  $('#meal-drink').innerHTML = chips('meal-drink', [...CLOUDS.map((c, i) => [i, c.name.replace(' Cloud', '')]), ['none', 'No drink']]);

  const box = () => {
    const pair = TACO_PAIRINGS[pick.tako];
    return pair && { filling: pick.tako, size: 8, ...pair };
  };
  const takoTitle = () => `8 pc ${byId(FILLINGS, pick.tako).name}`;

  function render() {
    $('#meal-qty').textContent = pick.qty;
    $('#meal [data-taco="-1"]').disabled = pick.qty <= 1;
    $('#meal [data-taco="1"]').disabled = pick.qty >= 20;
    const b = box();
    const drink = CLOUDS[pick.drink];
    $('#meal-tako-note').textContent = b ? `${takoTitle()} with ${byId(SAUCES, b.sauce).name}` : 'Just the tacos';
    $('#meal-drink-note').textContent = drink ? `${drink.name}, 16 oz, iced` : 'Nothing to drink';
    $('#meal-tune').hidden = !b;
    $('#meal-add').textContent = b || drink ? 'Add dinner to bag' : 'Add tacos to bag';
  }
  const setTako = (instant) => turnTo(wells[1], photo(byId(FILLINGS, pick.tako)?.img, `mt-${pick.tako}`), instant);
  const setDrink = (instant) => turnTo(wells[2], photo(CLOUDS[pick.drink]?.img, `md-${pick.drink}`), instant);

  $(`[name=meal-tako][value=${pick.tako}]`).checked = true;
  $(`[name=meal-drink][value="${pick.drink}"]`).checked = true;
  setTako(true);
  setDrink(true);
  render();

  const meal = $('#meal');
  meal.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'meal-tako') {
      pick.tako = value;
      setTako();
    } else if (name === 'meal-drink') {
      pick.drink = value;
      setDrink();
    }
    render();
  });
  meal.addEventListener('click', (e) => {
    const d = e.target.closest('[data-taco]')?.dataset.taco;
    if (!d) return;
    pick.qty = clamp(pick.qty + +d, 1, 20);
    render();
  });

  $('#meal-add').addEventListener('click', () => {
    const items = [{ title: TACOS, qty: pick.qty }];
    const b = box();
    if (b) {
      // same wording as a box from the builder, so matching boxes share a line in the bag
      const tops = TOPPINGS.filter((t) => b.toppings.includes(t.id)).map((t) => t.name.replace('+ ', ''));
      items.push({ title: takoTitle(), details: [`Sauce: ${byId(SAUCES, b.sauce).name}`, `Toppings: ${tops.join(', ')}`] });
    }
    if (CLOUDS[pick.drink]) items.push({ title: drinkTitle(CLOUDS[pick.drink].name) });
    orderItems(items, items.length > 1 ? 'Dinner added to your order' : 'Tacos added to your order');
  });
  $('#meal-quote').addEventListener('click', (e) => {
    addToQuote(TACOS);
    e.currentTarget.textContent = 'Tacos added to your quote';
    toast(`${TACOS} added to your catering quote`);
  });
  $('#meal-tune').addEventListener('click', () => {
    const b = box();
    setBox({ ...b, toppings: [...b.toppings] });
    glideTo($('#builder'));
  });
}

export function initBirria() {
  initDip();
  initMeal();
}
