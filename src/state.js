import { FILLINGS, SAUCES, TOPPINGS, DIPS, DRINKS, drinkTitle } from './data.js';

const byId = (list, id) => list.find((x) => x.id === id);

/* ---- the box being built ---- */
export const box = {
  filling: 'original',
  sauce: 'classic',
  toppings: ['bonito', 'aonori'],
  size: 8,
  qty: 1,
  dips: {},
  note: '',
  drink: 'none',
};
const boxSubs = [];
export const onBox = (fn) => boxSubs.push(fn);
export function setBox(patch) {
  Object.assign(box, patch);
  boxSubs.forEach((f) => f(box, patch));
}

export const fillingOf = () => byId(FILLINGS, box.filling);
export const sauceOf = () => byId(SAUCES, box.sauce);

export function boxLines() {
  const tops = TOPPINGS.filter((t) => box.toppings.includes(t.id)).map((t) => t.name.replace('+ ', ''));
  const dips = DIPS.filter((d) => box.dips[d.id]).map((d) => `${box.dips[d.id]} x ${d.name}`);
  const lines = [
    `${box.qty} x ${box.size} pc ${fillingOf().name}`,
    `Sauce: ${sauceOf().name}`,
    `Toppings: ${tops.length ? tops.join(', ') : 'none'}`,
  ];
  if (dips.length) lines.push(`Dipping cups: ${dips.join(', ')}`);
  if (box.drink !== 'none') lines.push(`Drink: ${byId(DRINKS, box.drink).name}`);
  if (box.note.trim()) lines.push(`Half & half / note: ${box.note.trim()}`);
  return lines;
}

/* ---- items collected for a catering quote, kept between visits ---- */
const QUOTE_KEY = 'hachi_quote_v1';
function loadQuote() {
  try {
    const saved = JSON.parse(localStorage.getItem(QUOTE_KEY));
    return Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}
export const quoteItems = loadQuote();
const quoteSubs = [];
export const onQuote = (fn) => quoteSubs.push(fn);
const emitQuote = () => {
  try {
    localStorage.setItem(QUOTE_KEY, JSON.stringify(quoteItems));
  } catch {
    /* still works for this visit */
  }
  quoteSubs.forEach((f) => f(quoteItems));
};
export function addToQuote(text) {
  if (!quoteItems.includes(text)) quoteItems.push(text);
  emitQuote();
}
export function removeFromQuote(i) {
  quoteItems.splice(i, 1);
  emitQuote();
}

/** The current box as bag items. Drinks and cups get their own lines so quantities stay clear. */
export function boxItems() {
  const tops = TOPPINGS.filter((t) => box.toppings.includes(t.id)).map((t) => t.name.replace('+ ', ''));
  const details = [`Sauce: ${sauceOf().name}`, `Toppings: ${tops.length ? tops.join(', ') : 'none'}`];
  if (box.note.trim()) details.push(`Note: ${box.note.trim()}`);
  const items = [{ title: `${box.size} pc ${fillingOf().name}`, details, qty: box.qty }];
  DIPS.forEach((d) => box.dips[d.id] && items.push({ title: `${d.name} dipping cup`, qty: box.dips[d.id] }));
  if (box.drink !== 'none') items.push({ title: drinkTitle(byId(DRINKS, box.drink).name), qty: 1 });
  return items;
}

/* ---- the order bag, kept between visits ---- */
const BAG_KEY = 'hachi_bag_v1';
const capQty = (n) => Math.min(99, Math.max(1, Math.round(Number(n)) || 1));
let nextId = 1;

function loadBag() {
  try {
    const saved = JSON.parse(localStorage.getItem(BAG_KEY));
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((i) => i && typeof i.title === 'string')
      .map((i) => ({
        id: nextId++,
        title: i.title,
        details: Array.isArray(i.details) ? i.details.filter((d) => typeof d === 'string') : [],
        qty: capQty(i.qty),
      }));
  } catch {
    return []; // private browsing or damaged data: start with an empty bag
  }
}

export let bag = loadBag();
export const bagCount = () => bag.reduce((n, i) => n + i.qty, 0);
const bagSubs = [];
export const onBag = (fn) => bagSubs.push(fn);
function commitBag(next) {
  bag = next;
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  } catch {
    /* the bag still works for this visit */
  }
  bagSubs.forEach((f) => f(bag));
}

export function addToBag(items) {
  const next = bag.map((i) => ({ ...i }));
  for (const { title, details = [], qty = 1 } of [items].flat()) {
    const same = next.find((i) => i.title === title && i.details.join('|') === details.join('|'));
    if (same) same.qty = capQty(same.qty + qty);
    else next.push({ id: nextId++, title, details, qty: capQty(qty) });
  }
  commitBag(next);
}
export const updateBagQty = (id, qty) => commitBag(bag.map((i) => (i.id === id ? { ...i, qty: capQty(qty) } : i)));
export const removeFromBag = (id) => commitBag(bag.filter((i) => i.id !== id));
export const clearBag = () => commitBag([]);
