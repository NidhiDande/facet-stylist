// The "Shop" panel: real products for one piece, already checked against her rules.
import { verdict as rules, closeness, facts, fits, letters, shows } from './check.js';
import { productFit } from './engine.js';
import { COUNTRIES, CURRENCY } from './countries.js';
import { IDEAS } from './pieces.js';

const $ = id => document.getElementById(id);
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const money = (n, c, extra) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', ...extra }).format(n); } catch { return `${n} ${c}`; } };
let state, save, piece, data, turn = 0;

// A few searches at a time, each remembered for ten minutes.
const memo = new Map(), waiting = [];
let busy = 0;
const next = () => { while (busy < 4 && waiting.length) { busy++; waiting.shift()().finally(() => { busy--; next(); }); } };
function api(name, cursor = '') {
  const { country, prefs } = state(), kind = IDEAS.find(p => p.name === name)?.kind;
  const fit = ['shoe', 'bag'].includes(kind) ? '' : prefs.size === 'plus' ? 'plus size' : prefs.height === 'average' ? '' : prefs.height;
  const query = String(new URLSearchParams({ piece: name, country, fit, cursor })), hit = memo.get(query);
  if (hit && Date.now() - hit.at < 6e5) return hit.job;
  const job = new Promise((ok, no) => {
    waiting.push(() => fetch('api/shop?' + query).then(async r => {
      const d = await r.json();
      if (!r.ok) throw Object.assign(new Error(d.error), { friendly: true });
      ok(d);
    }).catch(no));
    next();
  });
  memo.set(query, { at: Date.now(), job });
  job.catch(() => memo.delete(query));
  return job;
}
const TONES = {
  warm: /rust|mustard|brown|tan\b|camel|olive|orange|terracotta|coral|peach|gold|cream|beige|maroon|\bred\b|yellow/i,
  cool: /navy|blue|grey|gray|silver|lavender|lilac|purple|plum|\bpink\b|white|emerald|teal|black/i,
  neutral: /black|white|ivory|cream|beige|taupe|brown|nude|grey|gray|ecru|off-white|blush/i,
};
const verdict = (p, prefs) => rules(p.facts, prefs) || (fits(p.sizes, prefs.size) ? '' : 'not in your size');
const bare = u => u.split('?')[0];

// Changing an option should change the pictures, so anything already shown goes to the back.
const shown = new Set(), old = new Set();
export const showing = p => shown.add(p.title);
export function shuffle() { for (const t of shown) old.add(t); shown.clear(); while (old.size > 150) old.delete(old.values().next().value); }
const rank = (p, idea) => (old.has(p.title) ? 3 : 0) - ([...idea.tags, ...(idea.depth > 1 ? ['open'] : [])].some(t => shows(p.facts, t)) ? 2 : 0) + closeness(p.facts, idea) - (TONES[state().tone]?.test(p.title) ? 1 : 0) - (p.shop === 'Westside' ? .2 : 0) + productFit(p.facts, state());

// Real products for one idea that follow her rules, best first.
export async function picks(name, want = 1) {
  const idea = IDEAS.find(p => p.name === name), ok = d => d.products.filter(p => !verdict(p, state().prefs));
  const d = await api(name);
  let list = ok(d);
  if (list.length < want && d.next) list = [...list, ...await api(name, d.next).then(ok).catch(() => [])];
  return list.sort((a, b) => rank(a, idea) - rank(b, idea)).map(p => ({ ...p, rates: d.rates, rank: rank(p, idea) }));
}
export function price(p) {
  const currency = CURRENCY[state().country], rate = p.rates?.[currency.toLowerCase()];
  return p.currency === currency || !rate || p.usd === null ? money(p.amount, p.currency, Number.isInteger(p.amount) || p.amount >= 1000 ? { maximumFractionDigits: 0 } : {}) : `About ${money(p.usd * rate, currency, { maximumSignificantDigits: 3 })}`;
}
export const photo = (p, width = 500) => el('img', { src: p.image.includes('cdn.shopify.com') ? p.image + (p.image.includes('?') ? '&' : '?') + 'width=' + width : p.image, alt: '', loading: 'lazy' });
export const linkTo = p => ({ href: p.url, target: '_blank', rel: 'noopener' });
export function tile(p, note) {
  const shopPrice = price(p).startsWith('About') ? [el('p', { className: 'small', textContent: `Shop price ${money(p.amount, p.currency)} ${p.currency}` })] : [];
  return el('article', {}, el('a', { ...linkTo(p), tabIndex: -1, ariaHidden: 'true' }, photo(p)), el('div', {},
    el('p', { className: 'at', textContent: `Available at ${p.shop}` }), el('h4', { textContent: p.title }),
    el('p', { className: 'price', textContent: price(p) }), ...shopPrice,
    ...(note ? [el('p', { className: 'small', textContent: note })] : []),
    el('p', { className: 'small', textContent: facts(p.facts).join(', ') }),
    ...(p.sizes.length ? [el('p', { className: 'small', textContent: `Sizes: ${(letters(p.sizes).length ? letters(p.sizes) : p.sizes).join(', ')}` })] : []),
    el('a', { ...linkTo(p), className: 'btn', textContent: 'View at shop', ariaLabel: `View ${p.title} at ${p.shop}` })));
}

// Shops outside the catalogue get a plain search link: their photos need their permission.
export function elsewhere(words) {
  const q = 'women ' + words.toLowerCase().split(',')[0].replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const box = el('p', { className: 'elsewhere' });
  const kind = IDEAS.find(p => p.name === words) || {}, a = (textContent, href) => el('a', { href, target: '_blank', rel: 'noopener', textContent });
  if (state().country === 'IN') box.append('Look on ', a('Myntra', 'https://www.myntra.com/' + q.replaceAll(' ', '-')), ', ', a('H&M', 'https://www2.hm.com/en_in/search-results.html?q=' + encodeURIComponent(q)), ', ',
    a('Bewakoof', 'https://www.bewakoof.com/'), ', ', a('Gap', 'https://www.myntra.com/gap-women'), ', ',
    a('Nykaa Fashion', 'https://www.nykaafashion.com/' + (kind.mood === 'party' ? 'party-dresses/c/4710' : kind.kind === 'dress' && kind.mood !== 'festive' ? 'women/westernwear/dresses/c/5' : 'women/c/6557')), ' or ',
    a('Pantaloons', 'https://www.pantaloons.com/c/' + (kind.mood === 'festive' ? 'women-kurta-sets' : 'women')));
  return box;
}

// Without the server (such as on a preview page) the pieces keep their Google links.
export const shopReady = () => fetch('api/shop').then(r => r.ok && r.json()).then(d => !!d?.ready).catch(() => false);

export function setupShop(getState, onChange) {
  state = getState; save = onChange;
  for (const id of ['country', 'country2']) { $(id).append(...COUNTRIES.map(([v, t]) => el('option', { value: v, textContent: t }))); $(id).value = state().country; }
  for (const id of ['country', 'country2']) $(id).addEventListener('change', e => { state().country = e.target.value; $('country').value = $('country2').value = e.target.value; save(); if ($('shop').open) load(); });
  $('sort').addEventListener('change', show);
  $('shopClose').addEventListener('click', () => $('shop').close());
  $('shop').addEventListener('click', e => { if (e.target === $('shop')) $('shop').close(); });
}
export function openShop(name) {
  piece = IDEAS.find(p => p.name === name);
  $('shopTitle').textContent = name;
  $('country').value = state().country;
  $('shop').showModal();
  load();
}
async function load() {
  const mine = ++turn;
  data = null;
  $('products').replaceChildren();
  $('also').replaceChildren(elsewhere(piece.name));
  $('shopNote').textContent = 'Looking through real shops.';
  try {
    const d = await api(piece.name);
    if (mine !== turn) return;
    data = d; show();
    // A second page only when her rules leave too few.
    if (d.next && d.products.filter(p => !verdict(p, state().prefs)).length < 8) {
      const more = await api(piece.name, d.next).catch(() => null);
      if (more && mine === turn) { const had = new Set(d.products.map(p => bare(p.url))); data = { ...d, products: [...d.products, ...more.products.filter(p => !had.has(bare(p.url)))] }; show(); }
    }
  } catch (e) {
    if (mine === turn) $('shopNote').textContent = e.friendly ? e.message : 'The shops did not answer. Check your connection and try again.';
  }
}
function show() {
  if (!data) return;
  const { prefs } = state(), hidden = {};
  const ok = data.products.filter(p => { const v = verdict(p, prefs); if (v) hidden[v] = (hidden[v] || 0) + 1; return !v; });
  const by = $('sort').value;
  if (by === 'match') ok.sort((a, b) => rank(a, piece) - rank(b, piece));
  else ok.sort((a, b) => (by === 'low' ? 1 : -1) * ((a.usd ?? 1e9) - (b.usd ?? 1e9)));
  const why = Object.entries(hidden).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join(', ');
  $('shopNote').textContent = (ok.length ? `${ok.length} that ${ok.length === 1 ? 'follows' : 'follow'} your rules.` : 'Nothing here follows all your rules. Try another piece or loosen one rule.') + (why ? ` Hidden: ${why}.` : '');
  $('products').replaceChildren(...ok.map(p => tile({ ...p, rates: data.rates })));
}
