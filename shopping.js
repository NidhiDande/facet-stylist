// The "Shop" panel: real products for one piece, already checked against her rules.
import { findProducts, getRates } from './shop.js';
import { colourFit } from './colour.js';
import { desiNow, isDesi } from './desi.js';
import { SIZES, sizeFor, isPlus } from './data.js';
import { verdict as rules, closeness, facts, fits, letters, shows } from './check.js';
import { fromBrand } from './brands.js';
import { vibe } from './signatures.js';
import { productFit } from './engine.js';
import { COUNTRIES, CURRENCY, caps } from './countries.js';
import { IDEAS } from './pieces.js';

const $ = id => document.getElementById(id);
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
export const money = (n, c, extra) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', ...extra }).format(n); } catch { return `${n} ${c}`; } };
let state, save, piece, data, turn = 0;

async function askShop(path) {
  const r = await fetch(path), d = await r.json().catch(() => ({}));
  if (r.ok) return d;
  // The plain content type lets a browser ask the catalogue without a permission round trip it does not support.
  if (d.direct) try { const again = await fetch(d.direct.url, { method: 'POST', headers: { 'content-type': 'text/plain', accept: 'application/json, text/event-stream' }, body: d.direct.body }); if (again.ok) return await again.json(); } catch {}
  throw Object.assign(new Error(d.error || 'The shops did not answer. Try again in a moment.'), { friendly: true });
}
// A few searches at a time, each remembered for ten minutes.
const memo = new Map(), waiting = [];
let busy = 0;
const next = () => { while (busy < 4 && waiting.length) { busy++; waiting.shift()().finally(() => { busy--; next(); }); } };
// Brand groups are for India, where we know the shops by name.
export const brandNow = () => state().country === 'IN' ? state().brand || '' : '';
function api(name, cursor = '', style = state().theme, colour = '', brand = brandNow()) {
  const { country, prefs } = state(), kind = IDEAS.find(p => p.name === name)?.kind;
  const fit = ['shoe', 'bag'].includes(kind) ? '' : isPlus(sizeFor(kind, prefs)) ? 'plus size' : prefs.height === 'average' ? '' : prefs.height;
  const query = String(new URLSearchParams({ piece: name, country, fit, cursor, style, colour, price: state().price || '', brand })), hit = memo.get(query);
  if (hit && Date.now() - hit.at < 6e5) return hit.job;
  const job = new Promise((ok, no) => {
    waiting.push(async () => {
      try {
        const cap = state().price === 'low' ? caps(country)[2] : +state().price, rate = cap ? (await getRates())?.[CURRENCY[country].toLowerCase()] : 0;
        const ask = new URLSearchParams({ piece: name, country, fit, cursor, style, colour, brand, max: rate ? Math.ceil(cap / rate * 100) : '' });
        ok(await findProducts({ piece: name, country, cursor, brand }, async part => {
          return askShop(`api/shop?${ask}&part=${part}`);
        }).then(d => ({ ...d, products: d.products.map(p => ({ ...p, from: { style, colour, cursor, fit } })) })));
      } catch (e) { no(e); }
    });
    next();
  });
  memo.set(query, { at: Date.now(), job });
  job.catch(() => memo.delete(query));
  return job;
}
// A price in her own money, or null when we cannot convert it.
export const local = p => { const c = CURRENCY[state().country], rate = p.rates?.[c.toLowerCase()]; return p.currency === c ? p.amount : p.usd !== null && rate ? p.usd * rate : null; };
// Overseas shops we feature in India that post from abroad: say so, because customs can add to the price.
const ABROAD = /(^|\.)(frenchconnection|princesspolly|edikted|motelrocks|peppermayo|petalandpup)\.com$/;
export const posted = p => state().country === 'IN' && ABROAD.test(new URL(p.url).hostname) ? '. Ships from abroad, customs may be extra' : '';
const verdict = (p, prefs, kind) => rules(p.facts, prefs) || (fits(p.sizes, sizeFor(kind, prefs)) ? '' : 'not in your size') || (+state().price && !(local(p) <= +state().price) ? 'over your price' : '');
const bare = u => u.split('?')[0];

// Changing an option should change the pictures, so anything already shown goes to the back.
// Remembered between visits, with the style it appeared in: a product seen in one style should not turn up in the next.
let old = new Map();
try { old = new Map(JSON.parse(localStorage.getItem('facet-seen')) || []); } catch {}
const shown = new Map(old);
export const showing = p => { shown.delete(p.title); shown.set(p.title, state().theme); if (shown.size > 400) shown.delete(shown.keys().next().value); try { localStorage.setItem('facet-seen', JSON.stringify([...shown])); } catch {} };
export function shuffle() { old = new Map(shown); }
const stale = p => !old.has(p.title) ? 0 : old.get(p.title) === state().theme ? 3 : 7;
const rank = (p, idea) => stale(p) + (state().prefs.bold && ['top', 'dress'].includes(idea.kind) ? isBare(p) ? -2 : 4 : 0) + (isDesi(idea) ? vibe(p.facts.desi, desiNow(state())) : vibe(p.facts.said, state().theme) * (['kurti', 'coord'].includes(idea.mood) ? .9 : idea.mood ? .5 : 1)) - ([...idea.tags, ...(idea.depth > 1 ? ['open'] : [])].some(t => shows(p.facts, t)) ? 2 : 0) + closeness(p.facts, idea) + colourFit(p.facts.colour, state().skin, idea.kind)
  + (!idea.tags.length && idea.depth < 2 && ['sleeveless', 'crop', 'short', 'open'].some(t => shows(p.facts, t)) ? 1.5 : 0) - (p.shop === 'Westside' ? .2 : 0) + productFit(p.facts, state());

// Real products for one idea that follow her rules, best first.
// With a shade from her palette, that colour is searched for first.
// Shows some skin, by the shop's own words.
export const isBare = p => !!p.facts.bare;
export async function picks(name, want = 1, style, shade, brand = brandNow(), skip) {
  const idea = IDEAS.find(p => p.name === name), ok = d => d.products.map(p => ({ ...p, rates: d.rates })).filter(p => fromBrand(new URL(p.url).hostname, brand) && !verdict(p, state().prefs, idea.kind));
  const inShade = p => shade && p.facts.colour === shade.family;
  const tinted = shade ? await api(name, '', style, shade.name, brand).catch(() => null) : null;
  let list = tinted ? ok(tinted).filter(p => inShade(p) && !stale(p)) : [];
  const d = list.length ? tinted : await api(name, '', style, '', brand);
  if (!list.length) list = ok(d);
  // More pages while too few are new to her.
  for (let next = d !== tinted && d.next, page = 0; next && page < 3 && list.filter(p => !stale(p) && !skip?.has(p.title)).length < want; page++) { const more = await api(name, next, style, '', brand).catch(() => null); if (!more) break; list = [...list, ...ok(more)]; next = more.next; }
  return list.sort((a, b) => rank(a, idea) - rank(b, idea)).map(p => ({ ...p, rates: d.rates, rank: rank(p, idea) }));
}
export function price(p) {
  const currency = CURRENCY[state().country], rate = p.rates?.[currency.toLowerCase()];
  return p.currency === currency || !rate || p.usd === null ? money(p.amount, p.currency, Number.isInteger(p.amount) || p.amount >= 1000 ? { maximumFractionDigits: 0 } : {}) : `About ${money(p.usd * rate, currency, { maximumSignificantDigits: 3 })}`;
}
export const photo = (p, width = 500) => el('img', { src: p.image.includes('cdn.shopify.com') ? p.image + (p.image.includes('?') ? '&' : '?') + 'width=' + width : p.image, alt: '', loading: 'lazy' });
export const linkTo = p => ({ href: p.url, target: '_blank', rel: 'noopener' });
// Says plainly whether her size is listed.
export const sizeLine = (p, kind) => { const size = sizeFor(kind, state().prefs); return !size || !p.sizes.length ? '' : letters(p.sizes).length ? `Comes in your size, ${size}` : `Number sizes: you are usually ${SIZES.find(s => s[0] === size)[1]}. Check the shop's chart`; };
export function tile(p, note, reasons = []) {
  const shopPrice = price(p).startsWith('About') ? [el('p', { className: 'small', textContent: `Shop price ${money(p.amount, p.currency)} ${p.currency}` })] : [];
  return el('article', {}, el('a', { ...linkTo(p), tabIndex: -1, ariaHidden: 'true' }, photo(p)), el('div', {},
    el('p', { className: 'at', textContent: `Available at ${p.shop}` }), el('h4', { textContent: p.title }),
    el('p', { className: 'price', textContent: price(p) }), ...shopPrice,
    ...(posted(p) ? [el('p', { className: 'small', textContent: posted(p).slice(2) })] : []),
    ...(note ? [el('p', { className: 'match', textContent: note })] : []),
    ...reasons.filter(Boolean).map(t => el('p', { className: 'small', textContent: t })),
    el('p', { className: 'small facts', textContent: facts(p.facts).join(', ') }),
    ...(p.sizes.length ? [el('p', { className: 'small', textContent: `Sizes: ${(letters(p.sizes).length ? letters(p.sizes) : p.sizes).join(', ')}` })] : []),
    el('a', { ...linkTo(p), className: 'btn', textContent: 'View at shop', ariaLabel: `View ${p.title} at ${p.shop}` })));
}

// Shops outside the catalogue get a plain search link: their photos need their permission.
export function elsewhere(words) {
  const q = 'women ' + words.toLowerCase().split(',')[0].replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const box = el('p', { className: 'elsewhere' });
  const kind = IDEAS.find(p => p.name === words) || {}, a = (textContent, href) => el('a', { href, target: '_blank', rel: 'noopener', textContent });
  if (state().country === 'IN') box.append('Look on ', a('Myntra', 'https://www.myntra.com/' + q.replaceAll(' ', '-')), ', ', a('H&M', 'https://www2.hm.com/en_in/search-results.html?q=' + encodeURIComponent(q)), ', ',
    a('Max', 'https://www.maxfashion.in/'), ', ', a('Bewakoof', 'https://www.bewakoof.com/'), ', ', a('Gap', 'https://www.myntra.com/gap-women'), ', ',
    a('Nykaa Fashion', 'https://www.nykaafashion.com/' + (kind.mood === 'party' ? 'party-dresses/c/4710' : kind.kind === 'dress' && !['festive', 'kurti'].includes(kind.mood) ? 'women/westernwear/dresses/c/5' : 'women/c/6557')), ' or ',
    a('Pantaloons', 'https://www.pantaloons.com/c/' + (['festive', 'kurti'].includes(kind.mood) ? 'women-kurta-sets' : 'women')), '. For Zudio, ', a('find a store near you', 'https://www.google.com/maps/search/zudio+near+me'), '.');
  return box;
}

// Without the server (such as on a preview page) the pieces keep their Google links.
// Big-brand photos for the top of the homepage; a different piece each day.
export async function heroPicks() {
  const day = Math.floor(Date.now() / 864e5);
  return Promise.all([0, 1, 2].map(async n => {
    try {
      const list = ((await askShop(`api/shop?hero=${n}`)).result?.structuredContent?.products || []).map(p => {
        const v = p.variants?.[0], image = (p.media || []).find(m => m.type === 'image')?.url;
        return v?.price && image?.startsWith('https://') && v.url?.startsWith('https://') && !/petite|petticoat|blouse|\bkids?\b|girls/i.test(p.title) ? { title: p.title, url: v.url, image, shop: v.seller?.name || new URL(v.url).hostname, amount: v.price.amount / 100, currency: v.price.currency } : null;
      }).filter(Boolean);
      return list[day % list.length] || null;
    } catch { return null; }
  }));
}
export const shopReady = () => fetch('api/shop').then(r => r.ok && r.json()).then(d => !!d?.ready).catch(() => false);

export function setupShop(getState, onChange) {
  state = getState; save = onChange;
  for (const id of ['country', 'country2']) { $(id).append(...COUNTRIES.map(([v, t]) => el('option', { value: v, textContent: t }))); $(id).value = state().country; }
  for (const id of ['country', 'country2']) $(id).addEventListener('change', e => { state().country = e.target.value; if (state().price !== 'low') Object.assign(state(), { price: '', priced: false }); $('country').value = $('country2').value = e.target.value; save(); if ($('shop').open) load(); });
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
    if (d.next && d.products.filter(p => !verdict(p, state().prefs, piece.kind)).length < 8) {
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
  const ok = data.products.map(p => ({ ...p, rates: data.rates })).filter(p => { const v = verdict(p, prefs, piece.kind); if (v) hidden[v] = (hidden[v] || 0) + 1; return !v; });
  const by = $('sort').value;
  if (by === 'match') ok.sort((a, b) => rank(a, piece) - rank(b, piece));
  else ok.sort((a, b) => (by === 'low' ? 1 : -1) * ((a.usd ?? 1e9) - (b.usd ?? 1e9)));
  const why = Object.entries(hidden).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join(', ');
  $('shopNote').textContent = (ok.length ? `${ok.length} that ${ok.length === 1 ? 'follows' : 'follow'} your rules.` : 'Nothing here follows all your rules. Try another piece or loosen one rule.') + (why ? ` Hidden: ${why}.` : '');
  $('products').replaceChildren(...ok.map(p => tile({ ...p, rates: data.rates })));
}
