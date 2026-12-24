import { $, $$, toast, glideTo } from './util.js';
import { FILLINGS, SAUCES, TOPPINGS, SIZES, DIPS, DRINKS, PRESETS } from './data.js';
import { box, setBox, onBox, boxLines, boxItems, fillingOf, sauceOf, addToQuote } from './state.js';
import { paintInside } from './inside.js';
import { orderItems } from './order.js';

const bottle = (hex) => `<svg viewBox="0 0 60 112" aria-hidden="true">
  <path d="M26 4h8l3 20H23z" fill="#D61F3A"/><rect x="17" y="23" width="26" height="11" rx="3" fill="#D61F3A"/>
  <path d="M18 34h24c10 7 13 14 13 24v38c0 8-5 12-12 12H17c-7 0-12-4-12-12V58c0-10 3-17 13-24z" fill="${hex}" stroke="#1E1718" stroke-width="2.5"/>
  <path d="M14 58c0-6 2-10 6-14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/></svg>`;

const stepper = (attr, label, value) => `<span class="step" ${attr}>
  <button type="button" data-d="-1" aria-label="Fewer: ${label}">−</button><output>${value}</output>
  <button type="button" data-d="1" aria-label="More: ${label}">+</button></span>`;

function markup() {
  return `
  <fieldset class="bx-group bx-presets"><legend>Start with a favorite</legend>
    <div class="presets">${PRESETS.map((p) => `<button type="button" data-preset="${p.id}" aria-pressed="false">${p.name}</button>`).join('')}</div>
  </fieldset>

  <fieldset class="bx-group"><legend>Filling</legend>
    <div class="fills">${FILLINGS.map((f) => `
      <label class="fill" data-filling="${f.id}">
        <input type="radio" name="filling" value="${f.id}" />
        <canvas width="176" height="176" data-inside="${f.id}" aria-hidden="true"></canvas>
        <span><b>${f.name}</b><small>${f.tag}</small></span>
      </label>`).join('')}</div>
    <p class="bx-hint" id="bx-fill-desc"></p>
  </fieldset>

  <fieldset class="bx-group"><legend>Mayo</legend>
    <p class="bx-hint">Over dark, sweet-savory Osaka takoyaki glaze.</p>
    <div class="bottles">${SAUCES.map((s) => `
      <label class="bottle" data-sauce="${s.id}">
        <input type="radio" name="sauce" value="${s.id}" aria-label="${s.name}" />
        ${bottle(s.hex)}<span>${s.short}</span>
      </label>`).join('')}</div>
  </fieldset>

  <fieldset class="bx-group"><legend>On top</legend>
    <div class="chips">${TOPPINGS.map((t) => `
      <label class="chip" data-topping="${t.id}"><input type="checkbox" name="topping" value="${t.id}" /><span><i style="background:${t.hex}"></i>${t.name}</span></label>`).join('')}</div>
    <p class="bx-hint bx-warn" id="bx-veg" hidden></p>
  </fieldset>

  <fieldset class="bx-group"><legend>Box size</legend>
    <div class="sizes">${SIZES.map((n) => `
      <label class="size s${n}" data-size="${n}">
        <input type="radio" name="size" value="${n}" />
        <span><i class="dots">${'<em></em>'.repeat(n)}</i><b>${n} pcs</b>${n === 32 ? '<small>Party Pack</small>' : ''}</span>
      </label>`).join('')}</div>
    <div class="bx-row"><span>How many boxes</span>${stepper('id="bx-qty"', 'boxes', 1)}</div>
  </fieldset>

  <fieldset class="bx-group"><legend>Extra dipping cups</legend>
    <div class="dips">${DIPS.map((d) => `
      <div class="bx-row"><span><i class="cup" style="background:${d.hex}"></i>${d.name}</span>${stepper(`data-dip="${d.id}"`, d.name, 0)}</div>`).join('')}</div>
  </fieldset>

  <fieldset class="bx-group"><legend>Add a drink</legend>
    <div class="chips">${DRINKS.map((d) => `
      <label class="chip" data-drink="${d.id}"><input type="radio" name="drink" value="${d.id}" /><span><i class="glass${d.id === 'none' ? ' off' : ''}" style="background:${d.fill}"></i>${d.name}</span></label>`).join('')}</div>
  </fieldset>

  <div class="bx-group">
    <label class="bx-note" for="bx-note">Half &amp; half, or a special note</label>
    <input id="bx-note" type="text" maxlength="160" placeholder="4 Original, 4 Chizuyaki" />
  </div>

  <div class="bx-actions">
    <button class="btn btn-ginger" id="bx-order" type="button">Add box to order</button>
    <button class="btn btn-outline" id="bx-quote" type="button"><span>Add to <span class="on-wide">catering </span>quote</span></button>
  </div>`;
}

export function initBuilder() {
  const form = $('#bx-form');
  form.innerHTML = markup();
  form.addEventListener('submit', (e) => e.preventDefault());
  $$('[data-inside]', form).forEach((c) => paintInside(c, c.dataset.inside));

  let stage = null;
  let open = false;
  const openBtn = $('#bx-open');
  const setOpen = (v) => {
    open = v;
    openBtn.textContent = v ? 'Close it up' : 'Look inside';
    openBtn.setAttribute('aria-pressed', String(v));
    stage?.setOpen(v);
  };
  openBtn.addEventListener('click', () => setOpen(!open));

  form.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'filling') {
      setBox({ filling: value });
      setOpen(true); // changing what is inside should show the inside
    } else if (name === 'sauce') setBox({ sauce: value });
    else if (name === 'size') setBox({ size: +value });
    else if (name === 'drink') setBox({ drink: value });
    else if (name === 'topping') setBox({ toppings: $$('[name=topping]:checked', form).map((i) => i.value) });
  });
  $('#bx-note').addEventListener('input', (e) => setBox({ note: e.target.value }));

  form.addEventListener('click', (e) => {
    const preset = PRESETS.find((p) => p.id === e.target.closest('[data-preset]')?.dataset.preset);
    if (preset) {
      setBox({ ...preset.box, toppings: [...preset.box.toppings] });
      setOpen(false);
      stage?.refill();
      return;
    }
    const btn = e.target.closest('[data-d]');
    if (!btn) return;
    const d = +btn.dataset.d;
    const dip = btn.closest('[data-dip]')?.dataset.dip;
    if (dip) setBox({ dips: { ...box.dips, [dip]: Math.min(20, Math.max(0, (box.dips[dip] || 0) + d)) } });
    else setBox({ qty: Math.min(50, Math.max(1, box.qty + d)) });
  });

  $('#bx-order').addEventListener('click', () => {
    orderItems(boxItems(), 'Box added to your order');
    // the next box starts without this one's extras
    setBox({ qty: 1, dips: {}, drink: 'none', note: '' });
  });
  $('#bx-quote').addEventListener('click', () => {
    addToQuote(boxLines().join('; '));
    toast('Box added to your catering quote');
    glideTo($('#quote'));
  });

  function sync(_, patch = null) {
    const check = (name, v) => ($(`[name=${name}][value="${v}"]`, form).checked = true);
    check('filling', box.filling);
    check('sauce', box.sauce);
    check('size', box.size);
    check('drink', box.drink);
    $$('[name=topping]', form).forEach((i) => (i.checked = box.toppings.includes(i.value)));
    $('#bx-qty output').textContent = box.qty;
    if ($('#bx-note').value !== box.note) $('#bx-note').value = box.note;
    PRESETS.forEach((p) => {
      const on = Object.entries(p.box).every(([k, v]) => String([box[k]].flat().sort()) === String([v].flat().sort()));
      $(`[data-preset=${p.id}]`, form).setAttribute('aria-pressed', String(on));
    });
    $$('[data-dip]', form).forEach((s) => ($('output', s).textContent = box.dips[s.dataset.dip] || 0));
    $('#bx-fill-desc').textContent = fillingOf().desc;
    $('#bx-veg').hidden = box.filling !== 'veggieyaki';
    $('#bx-veg').textContent = box.toppings.includes('bonito')
      ? 'Bonito is fish. Vegetarian? Leave it off, and ask us about the batter and glaze.'
      : 'No bonito on this one. Strictly vegetarian? Ask us about the batter and glaze before you order.';
    const line = `${box.qty} × ${box.size} pc ${fillingOf().name}, ${sauceOf().name}`;
    $('#bx-summary').textContent = line;
    $('#bx-canvas').setAttribute('aria-label', `Your box: ${boxLines().join(', ')}`);

    if (!stage) return;
    const has = (k) => !patch || k in patch;
    if (has('filling')) stage.setFilling(box.filling);
    if (has('size')) stage.setSize(box.size);
    if (has('sauce')) stage.setSauce(sauceOf().hex);
    if (has('toppings')) stage.setToppings(box.toppings);
  }
  onBox(sync);
  sync();

  import('./takoyaki3d.js')
    .then((m) => {
      stage = m.createStage($('#bx-canvas'));
      sync();
      stage.setOpen(open);
      $('#builder').classList.add('ready');
    })
    .catch((err) => {
      console.warn('3D box unavailable, showing the photo instead.', err);
      $('#builder').classList.add('no-webgl');
    });

  /** Used by the menu: drop a filling in the box and bring the builder up */
  document.addEventListener('hachi:load', (e) => {
    setBox({ filling: e.detail });
    setOpen(true);
    glideTo($('#builder'));
  });
}
