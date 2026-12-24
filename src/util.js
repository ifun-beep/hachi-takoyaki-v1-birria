export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Small seeded random so every render looks the same */
export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* One shared scroll loop */
const scrollers = [];
let queued = false;
const runAll = () => {
  queued = false;
  scrollers.forEach((f) => f());
};
const queue = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(runAll);
};
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
export function onScroll(fn) {
  scrollers.push(fn);
  fn();
}
window.__jump = runAll;

/** 0 to 1 progress through a tall element with a pinned child */
export function pinProgress(el) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - innerHeight));
}

/** Scrolling up brings the header back, so leave room for it */
export function glideTo(el) {
  const top = el.getBoundingClientRect().top;
  const room = top < 0 ? $('#head').offsetHeight : 0;
  scrollTo({ top: scrollY + top - room, behavior: reduced ? 'auto' : 'smooth' });
}

let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  // a modal dialog covers the rest of the page, so the toast moves inside it
  const host = $('dialog[open]') || document.body;
  if (t.parentElement !== host) {
    t.classList.remove('on');
    host.append(t);
    void t.offsetWidth;
  }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const host = $('dialog[open]') || document.body;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:0;opacity:0';
    host.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export const niceDate = (v) => {
  if (!v) return '';
  const [y, m, d] = v.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
};
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
