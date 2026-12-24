import { $, $$, onScroll, pinProgress, smooth, reduced } from './util.js';
import { STEPS } from './data.js';

/* One big ball of a photo. It gets turned over by hand between steps. */
export function initCraft() {
  $('#craft-disc').innerHTML = `<div class="craft-turn">${STEPS.map(
    (s, i) => `<img src="${s.img}" alt="" style="transform:rotateX(${i * 180}deg)" />`
  ).join('')}</div>`;
  $('#craft-steps').innerHTML = STEPS.map(
    (s) => `<li><span class="craft-no">${s.no}</span><h3>${s.title}</h3><p>${s.text}</p></li>`
  ).join('');

  $('#craft-nav').innerHTML = STEPS.map((s) => `<button type="button" aria-label="Step ${s.no}: ${s.title}">${s.no}</button>`).join('');

  const track = $('#craft-track');
  const pills = $$('#craft-nav button');
  pills.forEach((b, i) =>
    b.addEventListener('click', () => {
      const top = track.getBoundingClientRect().top + scrollY;
      const travel = track.offsetHeight - innerHeight;
      scrollTo({ top: top + (travel * (i + 0.5)) / STEPS.length, behavior: reduced ? 'auto' : 'smooth' });
    })
  );
  const turn = $('.craft-turn');
  const imgs = $$('img', turn);
  const steps = $$('#craft-steps li');
  onScroll(() => {
    const t = pinProgress(track) * STEPS.length - 0.5;
    const base = Math.floor(t);
    const at = Math.min(STEPS.length - 1, Math.max(0, base + smooth(0.25, 0.75, t - base)));
    const near = Math.round(at);
    turn.style.transform = `rotateX(${-at * 180}deg)`;
    imgs.forEach((im, i) => (im.style.visibility = i === near ? 'visible' : 'hidden'));
    steps.forEach((s, i) => s.classList.toggle('on', i === near));
    pills.forEach((b, i) => (i === near ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  });
}
