// The "Shop" panel: real products for one piece, already checked against her rules.
import { verdict, closeness, facts } from './check.js';
import { COUNTRIES, CURRENCY } from './countries.js';
import { PIECES } from './pieces.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const money = (n, c, extra) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', ...extra }).format(n); } catch { return `${n} ${c}`; } };
let state, save, piece, data, turn = 0;

// Without the server (such as on a preview page) the pieces keep their Google links.
export const shopReady = () => fetch('api/shop').then(r => r.ok && r.json()).then(d => !!d?.ready).catch(() => false);

export function setupShop(getState, onChange) {
  state = getState; save = onChange;
  $('country').append(...COUNTRIES.map(([v, t]) => el('option', { value: v, textContent: t })));
  $('country').addEventListener('change', e => { state().country = e.target.value; save(); load(); });
  $('sort').addEventListener('change', show);
  $('shopClose').addEventListener('click', () => $('shop').close());
  $('shop').addEventListener('click', e => { if (e.target === $('shop')) $('shop').close(); });
}
export function openShop(name) {
  piece = PIECES.find(p => p.name === name);
  $('shopTitle').textContent = name;
  $('country').value = state().country;
  $('shop').showModal();
  load();
}
async function load() {
  const mine = ++turn, { country, prefs } = state();
  const fit = ['shoe', 'bag'].includes(piece.kind) ? '' : prefs.size === 'plus' ? 'plus size' : prefs.height === 'average' ? '' : prefs.height;
  $('products').replaceChildren();
  $('shopNote').textContent = 'Looking through real shops.';
  try {
    const page = async cursor => {
      const r = await fetch('api/shop?' + new URLSearchParams({ piece: piece.name, country, fit, cursor })), d = await r.json();
      if (!r.ok) throw Object.assign(new Error(d.error), { friendly: true });
      return d;
    };
    const d = await page('');
    if (mine !== turn) return;
    data = d; show();
    // A second page only when her rules leave too few.
    if (d.next && d.products.filter(p => !verdict(p.facts, prefs)).length < 6) {
      const more = await page(d.next).catch(() => null);
      if (more && mine === turn) { const had = new Set(d.products.map(p => p.url.split('?')[0])); data = { ...d, products: [...d.products, ...more.products.filter(p => !had.has(p.url.split('?')[0]))] }; show(); }
    }
  } catch (e) {
    if (mine === turn) $('shopNote').textContent = e.friendly ? e.message : 'The shops did not answer. Check your connection and try again.';
  }
}
function show() {
  if (!data) return;
  const { country, prefs } = state(), currency = CURRENCY[country], rate = data.rates?.[currency.toLowerCase()];
  const hidden = {}, ok = data.products.filter(p => { const v = verdict(p.facts, prefs); if (v) hidden[v] = (hidden[v] || 0) + 1; return !v; });
  const by = $('sort').value;
  if (by === 'match') ok.sort((a, b) => closeness(a.facts, piece) - closeness(b.facts, piece));
  else ok.sort((a, b) => (by === 'low' ? 1 : -1) * ((a.usd ?? 1e9) - (b.usd ?? 1e9)));
  const why = Object.entries(hidden).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join(', ');
  $('shopNote').textContent = (ok.length ? `${ok.length} that ${ok.length === 1 ? 'follows' : 'follow'} your rules.` : 'Nothing here follows all your rules. Try another piece or loosen one rule.') + (why ? ` Hidden: ${why}.` : '');
  $('products').replaceChildren(...ok.map(p => {
    const local = p.currency === currency || !rate || p.usd === null;
    const link = { href: p.url, target: '_blank', rel: 'noopener' };
    const img = el('img', { src: p.image.includes('cdn.shopify.com') ? p.image + (p.image.includes('?') ? '&' : '?') + 'width=500' : p.image, alt: '', loading: 'lazy' });
    return el('article', {}, el('a', { ...link, tabIndex: -1, ariaHidden: 'true' }, img), el('div', {},
      el('h4', { textContent: p.title }), el('p', { className: 'small', textContent: p.shop }),
      el('p', { className: 'price', textContent: local ? money(p.amount, p.currency) : `About ${money(p.usd * rate, currency, { maximumSignificantDigits: 3 })}` }),
      ...(local ? [] : [el('p', { className: 'small', textContent: `Shop price ${money(p.amount, p.currency)} ${p.currency}` })]),
      el('p', { className: 'small', textContent: facts(p.facts).join(', ') }),
      ...(p.sizes.length ? [el('p', { className: 'small', textContent: `Sizes: ${p.sizes.join(', ')}` })] : []),
      el('a', { ...link, className: 'btn', textContent: 'View at shop', ariaLabel: `View ${p.title} at ${p.shop}` })));
  }));
}
