// Server side: asks Shopify's Global Catalog for real versions of one of our pieces.
// Its rules: cache details at most 24 hours and prices 10 minutes, keep links untouched,
// show photos only with their listing, and never build a product database from the results.
import { IDEAS } from './pieces.js';
import { readListing, plain } from './check.js';
const ENDPOINT = 'https://catalog.shopify.com/api/ucp/mcp';
// Shopify's example profile is fine for trying things out. Host your own before launch.
const PROFILE = process.env.UCP_PROFILE_URL || 'https://shopify.dev/ucp/agent-profiles/examples/2026-08-25/valid-with-capabilities.json';
const RATES = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json';
const TEN_MIN = 6e5, cache = new Map();
let rates = { at: 0, usd: null };

async function getRates() {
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

// Tries again when the catalog drops a request or asks us to slow down.
async function ask(catalog, tries = 3) {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_catalog', arguments: { meta: { 'ucp-agent': { profile: PROFILE } }, catalog } } }),
    });
    if (!res.ok) throw Object.assign(new Error(`Catalog answered ${res.status}`), { final: res.status < 500 && res.status !== 429 });
    const answer = (await res.json()).result?.structuredContent;
    if (!Array.isArray(answer?.products)) throw new Error('Catalog sent no product list');
    return answer;
  } catch (e) {
    if (e.final || tries < 2) throw e;
    await new Promise(ok => setTimeout(ok, 700 * (4 - tries)));
    return ask(catalog, tries - 1);
  }
}

// Shops searched first in India: everyday, then Indian festive wear. Add a shop's own web address to feature it; only Shopify shops can be searched.
const FAVOURITES = {
  IN2: ['www.levi.in', 'www.veromoda.in', 'www.only.in', 'www.forevernew.co.in', 'in.benetton.com', 'www.uspoloassn.in', 'www.spykar.com', 'www.kotty.in', 'nobero.com', 'www.outzidr.com', 'www.littleboxindia.com', 'www.rarerabbit.in', 'www.houseoffett.com', 'www.bonkerscorner.com'],
  IN: ['www.westside.com', 'www.outzidr.com', 'uptownie.com', 'www.littleboxindia.com', 'thelabellife.com', 'kazo.com', 'sassafras.in', 'www.virgio.com', 'www.nicobar.com', 'offduty.in', 'www.rarerabbit.in', 'www.styleunion.in', 'www.globalrepublic.in', 'www.bonkerscorner.com', 'www.houseoffett.com', 'www.instafab.in', 'www.cottonworld.net', 'miraggiolife.com', 'zouk.co.in', 'www.lavieworld.com', 'www.tresmode.com'],
  festive: ['www.koskii.com', 'www.mulmul.com', 'www.libas.in', 'suta.in', 'www.janasya.com', 'www.anokherang.com', 'www.shobitam.com', 'www.houseofchikankari.in', 'www.styleunion.in', 'www.westside.com', 'www.needledust.com', 'fizzygoblet.com'],
};

export function findProducts({ piece: name, country, fit, cursor = '' }) {
  const piece = IDEAS.find(p => p.name === name);
  if (!piece || !/^[A-Z]{2}$/.test(country) || !['', 'petite', 'tall', 'plus size'].includes(fit) || !/^[\w=+/.-]{0,2000}$/.test(cursor)) return Promise.reject(Object.assign(new Error('Bad request'), { status: 400 }));
  const key = [name, country, fit, cursor].join('|'), hit = cache.get(key);
  if (hit && Date.now() - hit.at < TEN_MIN) return hit.data;
  const data = search(piece, country, fit, cursor);
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  cache.set(key, { at: Date.now(), data });
  data.catch(() => cache.delete(key));
  return data;
}

async function search(piece, country, fit, cursor) {
  const name = piece.name, length = piece.kind !== 'dress' ? '' : piece.detail.includes('knee') ? ' knee length' : piece.detail.includes('mini') ? ' mini' : /midi|column/.test(piece.detail.join()) ? ' midi' : '';
  const catalog = {
    query: piece.mood === 'festive' ? `${name.toLowerCase()} women` : `women's ${fit} ${name.toLowerCase()}${/dress|gown|midi/i.test(name) && !name.toLowerCase().includes(length.trim() || ' ') ? length : ''}${piece.kind === 'dress' && !/dress|gown/i.test(name) ? ' dress' : ''}${/sleeve/i.test(name) ? '' : { elbow: ' with elbow sleeves', long: ' with long sleeves', short: ' with short sleeves' }[piece.sleeve] || ''}`.replace(/\s+/g, ' '),
    context: { address_country: country },
    filters: { available: true, condition: ['new'], ships_to: { country }, attributes: [{ name: 'Target gender', values: ['Female'] }] },
    pagination: { limit: 10 }, // the most a page can hold without an account
  };
  const favourites = country === 'IN' ? FAVOURITES[piece.mood === 'festive' ? 'festive' : 'IN'] : null;
  const paged = c => cursor ? { ...c, pagination: { ...c.pagination, cursor } } : c;
  const ratesSoon = getRates();
  const from = shops => ({ ...catalog, filters: { ...catalog.filters, shops } });
  // Two groups of shops at once, so the well-known names do not crowd out the rest.
  const second = favourites === FAVOURITES.IN && !cursor && !['shoe', 'bag'].includes(piece.kind) ? ask(from(FAVOURITES.IN2)).catch(() => null) : null;
  const first = await ask(paged(favourites ? from(favourites) : catalog));
  const usd = await ratesSoon, seen = [], data = [];
  const add = found => {
    for (const p of found) {
      const v = p.variants?.[0], url = https(v?.url), image = https((p.media || []).find(m => m.type === 'image')?.url);
      if (!url || !image || !v.price || new URL(url).hostname.endsWith('.myshopify.com')) continue; // unfinished or copycat shops
      if ((p.options || []).some(o => o.values?.some(x => /custom/i.test(x.label)))) continue; // made to order: the text lists choices, not this garment
      const w = words(p.title);
      if (seen.some(s => s.title === p.title || same(s.w, w))) continue;
      seen.push({ title: p.title, w });
      const text = [p.description?.plain, p.description?.html, ...(p.metadata?.top_features || [])].filter(Boolean).join('. ');
      const facts = readListing(p.title, text, piece);
      if (piece.must && !new RegExp(piece.must, 'i').test(p.title + ' ' + plain(text).slice(0, 900))) facts.right = false;
      const amount = v.price.amount / 10 ** digits(v.price.currency), rate = usd?.[v.price.currency.toLowerCase()];
      data.push({
        title: p.title.replace(/\s*\|\s*/g, ': ').replace(/\s+/g, ' '), url, image, shop: v.seller?.name || new URL(url).hostname, amount, currency: v.price.currency, usd: rate ? amount / rate : null,
        sizes: (p.options || []).filter(o => /size/i.test(o.name)).flatMap(o => o.values.map(x => x.label)).slice(0, 12),
        facts,
      });
    }
  };
  add(first.products);
  if (second) add((await second)?.products || []);
  // Too few good ones at the favourites: ask every shop based in the country too.
  if (favourites && !cursor && data.filter(p => p.facts.right).length < (piece.mood ? 9 : 6)) {
    await ask({ ...catalog, filters: { ...catalog.filters, ships_from: [{ country }] } }).then(d => add(d.products)).catch(() => {});
  }
  return { products: data, rates: usd, next: first.pagination?.has_next_page ? first.pagination.cursor : '' };
}
