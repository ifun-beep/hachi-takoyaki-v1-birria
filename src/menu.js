import { $, $$, toast } from './util.js';
import { FILLINGS, CLOUDS, VAULT, FILTERS, DISH_TAGS, TACOS, drinkTitle } from './data.js';
import { addToQuote } from './state.js';
import { orderItems } from './order.js';

export function initMenu() {
  /* Takoyaki: one big round photo follows whichever row you are on */
  $('#tk-photo').innerHTML = FILLINGS.map((f, i) => `<img src="${f.img}" alt="" class="${i ? '' : 'on'}" loading="lazy" />`).join('');
  $('#tk-list').innerHTML = FILLINGS.map((f) => `
    <li>
      <img src="${f.img}" alt="${f.alt}" loading="lazy" />
      <div>
        <h3>${f.name}</h3>
        <p class="tk-tag">${f.tag}</p>
        <p>${f.desc}</p>
        <div class="tk-buy"><button class="btn btn-ube" type="button" data-load="${f.id}">Put it in a box</button><span>4 · 6 · 8 · 32 pcs</span></div>
      </div>
    </li>`).join('');

  const photos = $$('#tk-photo img');
  const rows = $$('#tk-list li');
  const show = (i) => {
    photos.forEach((p, n) => p.classList.toggle('on', n === i));
    rows.forEach((r, n) => r.classList.toggle('on', n === i));
  };
  rows.forEach((r, i) => {
    r.addEventListener('pointerenter', () => show(i));
    r.addEventListener('focusin', () => show(i));
  });
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => e.isIntersecting && show(rows.indexOf(e.target))),
    { rootMargin: '-45% 0px -45% 0px' }
  );
  rows.forEach((r) => io.observe(r));
  show(0);

  $('#clouds-row').innerHTML = CLOUDS.map((d) => `
    <li>
      <div class="tumbler"><img src="${d.img}" alt="${d.name}" loading="lazy" /></div>
      <h4>${d.name}</h4>
      <p>${d.desc}</p>
      <button class="link" type="button" data-drink-order="${d.name}">Order this drink</button>
    </li>`).join('');

  $('#vault').innerHTML = VAULT.map((v) => {
    const pic = v.img
      ? `<div class="pic"><img src="${v.img}" alt="${v.alt}" loading="lazy" /></div>`
      : `<div class="pic tira" data-todo="photo: house-tiramisu" aria-hidden="true"><span>Tira</span><span>mi</span><span>su</span></div>`;
    return `<li class="v-${v.id}${v.round ? ' v-round' : ''}">${pic}
      <div><h3>${v.name}</h3><p>${v.desc}</p>
      <button class="link" type="button" data-vault="${v.name}">Add to catering quote</button></div></li>`;
  }).join('');

  $('#menu').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.load) document.dispatchEvent(new CustomEvent('hachi:load', { detail: b.dataset.load }));
    if ('orderTacos' in b.dataset) orderItems({ title: TACOS }, 'Tacos added to your order');
    if (b.dataset.drinkOrder) orderItems({ title: drinkTitle(b.dataset.drinkOrder) }, `${b.dataset.drinkOrder} added to your order`);
    if (b.dataset.vault) {
      addToQuote(b.dataset.vault);
      b.textContent = 'Added to your quote';
      toast(`${b.dataset.vault} added to your catering quote`);
    }
  });

  /* Dietary and craving filters */
  const bar = $('#menu-filters');
  bar.innerHTML = FILTERS.map((f) => `<button type="button" data-filter="${f.id}">${f.name}</button>`).join('');
  const filter = (id) => {
    const fits = (dish) => id === 'all' || DISH_TAGS[dish].includes(id);
    $$('button', bar).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === id)));
    const on = FILLINGS.map((f) => fits(f.id));
    rows.forEach((r, i) => {
      r.hidden = !on[i];
      r.classList.toggle('end', i === on.lastIndexOf(true));
    });
    $('.tk').hidden = !on.includes(true);
    $('.tk').classList.toggle('solo', on.filter(Boolean).length === 1);
    $('.birria').hidden = !fits('birria');
    $('.clouds').hidden = !fits('clouds');
    if (on.includes(true)) show(on.indexOf(true));
    const n = on.filter(Boolean).length + (fits('birria') ? 1 : 0) + (fits('clouds') ? CLOUDS.length : 0);
    $('#menu-count').textContent = `Showing ${n} ${n === 1 ? 'dish' : 'dishes'}`;
  };
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (b) filter(b.dataset.filter);
  });
  filter('all');

  /* Tabs */
  const tabs = $$('[role=tab]');
  const pick = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') pick(tabs[(i + 1) % tabs.length], true);
    });
  });
}
