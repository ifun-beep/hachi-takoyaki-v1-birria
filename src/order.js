import { $, $$, toast, copyText, niceDate, todayISO, onScroll, glideTo } from './util.js';
import { QUICK_ADDS } from './data.js';
import { bag, bagCount, onBag, addToBag, updateBagQty, removeFromBag, clearBag } from './state.js';

const COPY_LABEL = 'Copy Order for DM / Text';
let edited = false;

function compose() {
  const day = niceDate($('#or-day').value);
  const time = $('#or-time').value;
  const note = $('#or-note').value.trim();
  const name = $('#or-name').value.trim();
  const lines = ["Hi Hachi! I'd like to order:", ''];
  bag.forEach((i) => lines.push(`${i.qty} x ${i.title}`, ...i.details.map((d) => `   ${d}`)));
  if (note) lines.push('', `Notes: ${note}`);
  lines.push(
    '',
    `Name: ${name || '...'}`,
    `Pickup: ${[day, time && `at ${time}`].filter(Boolean).join(' ') || '...'}`,
    '',
    'Can you confirm the price and pickup spot? Thank you!'
  );
  return lines.join('\n');
}

function refresh() {
  if (!edited) $('#or-msg').value = compose();
  $('#or-reset').hidden = !edited;
  $('#or-copy').textContent = COPY_LABEL;
  $('#or-sms').href = `sms:+15879901391?&body=${encodeURIComponent($('#or-msg').value)}`;
}

const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

function bagRow(item) {
  const act = (name, text, label, disabled = false) => {
    const b = el('button', { type: 'button', textContent: text, disabled });
    b.dataset.act = name;
    b.setAttribute('aria-label', `${label}: ${item.title}`);
    return b;
  };
  const li = el('li', {},
    el('div', { className: 'bag-what' }, el('b', { textContent: item.title }), ...item.details.map((d) => el('small', { textContent: d }))),
    el('span', { className: 'step' },
      act('less', '−', 'Fewer', item.qty <= 1),
      el('output', { textContent: item.qty }),
      act('more', '+', 'More', item.qty >= 99)),
    act('remove', '✕', 'Remove'));
  li.dataset.id = item.id;
  li.classList.toggle('plain', !item.details.length);
  li.lastChild.className = 'bag-x';
  return li;
}

function renderBag() {
  const n = bagCount();
  $$('[data-bag-count]').forEach((c) => (c.textContent = n));
  $$('[data-bag-btn]').forEach((b) => (b.hidden = !n));

  // rebuilding the list would drop keyboard focus, so put it back
  const list = $('#bag-list');
  const had = list.contains(document.activeElement) && document.activeElement;
  const where = had && { id: had.closest('li').dataset.id, act: had.dataset.act };
  list.replaceChildren(...bag.map(bagRow));
  if (where) {
    const row = $(`li[data-id="${where.id}"]`, list);
    ((row && ($(`[data-act=${where.act}]:enabled`, row) || $('.step button:enabled', row))) || $('#order-close')).focus();
  }

  list.hidden = !n;
  $('#order-full').hidden = !n;
  $('#bag-clear').hidden = !n;
  $('#bag-empty').hidden = !!n;

  if (edited) {
    edited = false;
    toast('Message updated to match your bag');
  }
  refresh();
}

export function openOrder() {
  const dlg = $('#order');
  if (!dlg.open) dlg.showModal();
}

/** Add something, show the bag, say so */
export function orderItems(items, message) {
  addToBag(items);
  openOrder();
  $('#order').scrollTop = 0;
  toast(message);
}

export function initOrder() {
  const dlg = $('#order');
  $('#or-day').min = todayISO();
  $('#bag-adds').innerHTML = QUICK_ADDS.map((q, i) => `<button type="button" data-quick="${i}">${q.label}</button>`).join('');

  $$('[data-open-order]').forEach((b) => b.addEventListener('click', openOrder));
  ['#order-close', '#bag-keep'].forEach((s) => $(s).addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());
  $('#bag-build').addEventListener('click', () => {
    dlg.close();
    glideTo($('#builder'));
  });

  $('#bag-list').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    const id = +e.target.closest('li').dataset.id;
    const item = bag.find((i) => i.id === id);
    if (act === 'remove') removeFromBag(id);
    else updateBagQty(id, item.qty + (act === 'more' ? 1 : -1));
  });
  $('#bag-adds').addEventListener('click', (e) => {
    const q = QUICK_ADDS[e.target.closest('[data-quick]')?.dataset.quick];
    if (!q) return;
    addToBag({ title: q.title });
    toast(`${q.label.replace('+ ', '')} added`);
  });
  $('#bag-clear').addEventListener('click', () => {
    clearBag();
    $('#bag-build').focus();
  });

  ['#or-name', '#or-day', '#or-time', '#or-note'].forEach((s) => $(s).addEventListener('input', refresh));
  $('#or-msg').addEventListener('input', () => {
    edited = true;
    refresh();
  });
  $('#or-reset').addEventListener('click', () => {
    edited = false;
    refresh();
  });

  const copy = async () => {
    const ok = await copyText($('#or-msg').value);
    $('#or-copy').textContent = ok ? 'Copied. Now paste it to us below' : 'Could not copy. Select the message above';
    if (ok) toast('Order copied. Paste it into a DM or text');
    return ok;
  };
  $('#or-copy').addEventListener('click', copy);
  // Tapping a channel copies first, so the message is ready to paste on arrival
  $$('[data-send]').forEach((a) => a.addEventListener('click', copy));

  onBag(renderBag);
  renderBag();

  // Floating bag: after the hero, and out of the way of the builder's own bottom bar
  const fab = $('#bag-fab');
  const hero = $('#hero');
  const builder = $('#builder');
  onScroll(() => {
    const b = builder.getBoundingClientRect();
    const overBar = b.top < innerHeight - 40 && b.bottom > innerHeight - 100;
    fab.classList.toggle('up', hero.getBoundingClientRect().bottom < innerHeight * 0.6 && !overBar);
  });
}
