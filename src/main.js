import { $, $$, onScroll, glideTo } from './util.js';
import { initPan } from './pan.js';
import { initBirria } from './birria.js';
import { initBuilder } from './builder.js';
import { initMenu } from './menu.js';
import { initCraft } from './craft.js';
import { initCatering } from './catering.js';
import { initOrder } from './order.js';
import { initSchedule } from './schedule.js';

initPan();
initBirria();
initBuilder();
initMenu();
initCraft();
initSchedule();
initCatering();
initOrder();

/* Header: hides on the way down, returns on the way up */
const head = $('#head');
const toggle = $('#nav-toggle');
// --head lets sticky things sit below the header while it is showing
const setAway = (away) => {
  head.classList.toggle('away', away);
  document.documentElement.classList.toggle('head-in', !away);
};
setAway(false);
const setNav = (open) => {
  head.classList.toggle('nav-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
};
toggle.addEventListener('click', () => setNav(!head.classList.contains('nav-open')));

let lastY = window.scrollY;
onScroll(() => {
  const y = window.scrollY;
  if (Math.abs(y - lastY) < 6) return;
  setAway(y > lastY && y > 120);
  if (y > lastY) setNav(false);
  lastY = y;
});
head.addEventListener('focusin', () => setAway(false));

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    setNav(false);
    glideTo(target);
    history.replaceState(null, '', a.getAttribute('href'));
  })
);
