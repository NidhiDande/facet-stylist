// Reads the catalogue's answer: which products are real, follow the idea, and what the shop says about them.
// Runs in the browser, and on the server only for AI try-on.
import { IDEAS } from './pieces.js';
import { speaks } from './signatures.js';
import { readListing, shopColour, plain } from './check.js';
import { speaksDesi } from './desi.js';

const RATES = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json';
let rates = { at: 0, usd: null }, asking;
export const getRates = () => asking ||= loadRates().finally(() => { asking = null; });
async function loadRates() {
  if (Date.now() - rates.at > 432e5) {
    const usd = await fetch(RATES, { signal: AbortSignal.timeout(5000) }).then(r => r.ok ? r.json() : null).then(d => d?.usd).catch(() => null);
    rates = usd ? { at: Date.now(), usd } : { ...rates, at: Date.now() - 432e5 + 3e5 }; // failed: try again in five minutes
  }
  return rates.usd;
}
const digits = c => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits; } catch { return 2; } };
const https = u => { try { return new URL(u).protocol === 'https:' ? u : null; } catch { return null; } };
const words = t => new Set(t.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && w !== 'women' && w !== 'womens'));
const same = (a, b) => { const n = [...a].filter(w => b.has(w)).length, all = a.size + b.size - n; return all > 6 && n / all > .72; };


// Everything we know about one listing, from the shop's own words.
export function factsOf(p, piece) {
  const text = [p.description?.plain, p.description?.html, ...(p.metadata?.top_features || [])].filter(Boolean).join('. '), words = plain(text), facts = readListing(p.title, text, piece);
  if (piece.must && !new RegExp(piece.must, 'i').test(p.title + ' ' + words.slice(0, 900))) facts.right = false;
  return Object.assign(facts, { said: speaks(p.title, words.slice(0, 600)), desi: speaksDesi(p.title, words.slice(0, 600)), colour: shopColour(p.title, p.options || [], words) });
}
// askPart(part) gives the raw answer to one of the searches in catalog.js.
export async function findProducts({ piece: name, country, cursor = '', brand = '' }, askPart) {
  const piece = IDEAS.find(p => p.name === name), home = country === 'IN', soon = getRates();
  const open = async part => { const a = (await askPart(part))?.result?.structuredContent; if (!Array.isArray(a?.products)) throw new Error('The catalogue sent no product list'); return a; };
  const narrow = home && brand && brand !== 'in';
  const second = home && !narrow && !cursor && piece.mood !== 'festive' && !['shoe', 'bag'].includes(piece.kind) ? open('2').catch(() => null) : null;
  const first = await open('1'), usd = await soon, seen = [], data = [];
  const add = found => {
    for (const p of found) {
      const v = p.variants?.[0], url = https(v?.url), image = https((p.media || []).find(m => m.type === 'image')?.url);
      if (!url || !image || !v.price || /\.myshopify\.com$|(^|\.)bibakurti\.store$/.test(new URL(url).hostname)) continue; // unfinished or copycat shops
      if ((p.options || []).some(o => o.values?.some(x => /custom/i.test(x.label)))) continue; // made to order: the text lists choices, not this garment
      const w = words(p.title);
      if (seen.some(s => s.title === p.title || same(s.w, w))) continue;
      seen.push({ title: p.title, w });
      const facts = factsOf(p, piece);
      const amount = v.price.amount / 10 ** digits(v.price.currency), rate = usd?.[v.price.currency.toLowerCase()];
      data.push({
        title: p.title.replace(/\s*\|\s*/g, ': ').replace(/\s+/g, ' '), url, image, shop: v.seller?.name || new URL(url).hostname, amount, currency: v.price.currency, usd: rate ? amount / rate : null,
        sizes: (p.options || []).filter(o => /size/i.test(o.name)).flatMap(o => o.values.map(x => x.label)).slice(0, 12),
        facts, kind: piece.kind,
      });
    }
  };
  add(first.products);
  if (second) add((await second)?.products || []);
  // Too few good ones at the favourites: ask every shop based in the country too.
  if (home && !cursor && data.filter(p => p.facts.right).length < (piece.mood || piece.signature ? 9 : 6)) await open('3').then(d => add(d.products)).catch(() => {});
  return { products: data, rates: usd, next: first.pagination?.has_next_page ? first.pagination.cursor : '' };
}
