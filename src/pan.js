import { $, $$, onScroll, pinProgress, clamp, lerp, rng } from './util.js';

/*
 * The hero pan. Eight wells spell TAKO / YAKI (TA KO YA KI in pairs on phones).
 * Scrolling turns each ball over, one by one, onto a slice of a single photo.
 * Then the wells widen until the whole picture is there.
 */
const PHOTO = './assets/images/photos-v3/takoyaki-boat-clean.jpg';
const O_PHOTO = './assets/images/photos-v3/inside-2.jpg';

/** An uneven pour of glaze with a few drips, plus browning and aonori */
function glaze(i) {
  const rand = rng(i + 11);
  const n = 13;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    const r = k % 3 === i % 3 ? 41 + rand() * 4 : 34 + rand() * 4;
    return [50 + Math.cos(a) * r, 49 + Math.sin(a) * r];
  });
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  const d = `M${mid(pts[n - 1], pts[0])}` + pts.map((p, k) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(k + 1) % n])}`).join('') + 'Z';
  const scatter = (count, min, max, fn) =>
    Array.from({ length: count }, () => {
      const a = rand() * Math.PI * 2;
      const r = min + rand() * (max - min);
      return fn((50 + Math.cos(a) * r).toFixed(1), (50 + Math.sin(a) * r).toFixed(1));
    }).join('');
  const brown = scatter(9, 39, 47, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="${(2 + rand() * 4).toFixed(1)}" ry="${(1.5 + rand() * 2).toFixed(1)}" fill="#7A330A" opacity=".45" transform="rotate(${(rand() * 180) | 0} ${x} ${y})"/>`);
  const nori = scatter(34, 8, 39, (x, y) => `<rect x="${x}" y="${y}" width="${(1 + rand() * 1.7).toFixed(1)}" height="1" fill="${rand() > 0.5 ? '#7DB54A' : '#4C8A35'}" transform="rotate(${(rand() * 180) | 0} ${x} ${y})"/>`);
  return `<svg class="glaze" viewBox="0 0 100 100">
    <defs><radialGradient id="gz${i}" cx=".36" cy=".2" r=".85"><stop offset="0" stop-color="#A3481D"/><stop offset=".4" stop-color="#672109"/><stop offset="1" stop-color="#3A0F04"/></radialGradient></defs>
    ${brown}<path d="${d}" transform="translate(0 1.6)" fill="#3A0F04" opacity=".5"/><path d="${d}" fill="url(#gz${i})"/>
    <path d="M24 38Q29 23 45 19" fill="none" stroke="#FFE3C4" stroke-width="3" stroke-linecap="round" opacity=".75"/><circle cx="52" cy="18.6" r="1.6" fill="#FFE3C4" opacity=".75"/>${nori}</svg>`;
}

export function initPan() {
  const pan = $('#pan');
  pan.innerHTML =
    [...'TAKOYAKI']
      .map((ch, i) => {
        const front =
          ch === 'O'
            ? `<div class="face front face-o"><img src="${O_PHOTO}" alt="" /></div>`
            : `<div class="face front"><div class="ball">${glaze(i)}<b>${ch}</b></div></div>`;
        return `<div class="well" style="--i:${i}"><div class="turn">${front}<div class="face back"><img src="${PHOTO}" alt="" /></div></div></div>`;
      })
      .join('') +
    `<div class="pan-photo"><img src="${PHOTO}" alt="" /></div>
     <p class="pan-cap">Crisp shell.<br />Molten middle.</p>`;

  const wells = $$('.well', pan);
  wells.forEach((w) => {
    w.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && w.classList.add('nudge'));
    w.addEventListener('pointerleave', () => w.classList.remove('nudge'));
    w.addEventListener('click', () => w.classList.toggle('nudge'));
  });

  const hero = $('#hero');
  onScroll(() => {
    const p = pinProgress(hero);
    wells.forEach((w, i) => w.classList.toggle('turned', p > 0.06 + i * 0.05));
    const open = clamp((p - 0.58) / 0.24);
    pan.classList.toggle('merging', p > 0.56);
    pan.classList.toggle('whole', open >= 1);
    pan.style.setProperty('--open', lerp(92, 146, open).toFixed(2));
  });
}
