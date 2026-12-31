// Server side: asks Shopify's Global Catalog for real versions of one of our pieces.
// Its rules: cache details at most 24 hours and prices 10 minutes, keep links untouched,
// show photos only with their listing, and never build a product database from the results.
import { PIECES } from './pieces.js';
import { readListing } from './check.js';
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

// One retry, because the catalog now and then drops a request.
async function ask(catalog, tries = 2) {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_catalog', arguments: { meta: { 'ucp-agent': { profile: PROFILE } }, catalog } } }),
    });
    if (!res.ok) throw Object.assign(new Error(`Catalog answered ${res.status}`), { final: res.status < 500 });
    return (await res.json()).result?.structuredContent;
  } catch (e) {
    if (e.final || tries < 2) throw e;
    return ask(catalog, tries - 1);
  }
}

export async function findProducts({ piece: name, country, fit, cursor = '' }) {
  const piece = PIECES.find(p => p.name === name);
  if (!piece || !/^[A-Z]{2}$/.test(country) || !['', 'petite', 'tall', 'plus size'].includes(fit) || !/^[\w=+/.-]{0,2000}$/.test(cursor)) throw Object.assign(new Error('Bad request'), { status: 400 });
  const key = [name, country, fit, cursor].join('|'), hit = cache.get(key);
  if (hit && Date.now() - hit.at < TEN_MIN) return hit.data;
  const length = piece.kind !== 'dress' ? '' : piece.detail.includes('knee') ? ' knee length' : piece.detail.includes('mini') ? ' mini' : /midi|column/.test(piece.detail.join()) ? ' midi' : '';
  const catalog = {
    query: `women's ${fit} ${name.toLowerCase()}${/dress|gown|midi/i.test(name) && !name.toLowerCase().includes(length.trim() || ' ') ? length : ''}${piece.kind === 'dress' && !/dress|gown/i.test(name) ? ' dress' : ''}${/sleeve/i.test(name) ? '' : { elbow: ' with elbow sleeves', long: ' with long sleeves', short: ' with short sleeves' }[piece.sleeve] || ''}`.replace(/\s+/g, ' '),
    context: { address_country: country },
    filters: { available: true, condition: ['new'], ships_to: { country }, attributes: [{ name: 'Target gender', values: ['Female'] }] },
    pagination: { limit: 10, ...(cursor && { cursor }) }, // 10 a page is the most without an account
  };
  const [answer, usd] = await Promise.all([ask(catalog), getRates()]);
  const found = answer?.products;
  if (!Array.isArray(found)) throw Object.assign(new Error('Catalog sent no product list'), { status: 502 });

  const seen = [], data = [];
  for (const p of found) {
    const v = p.variants?.[0], url = https(v?.url), image = https((p.media || []).find(m => m.type === 'image')?.url);
    if (!url || !image || !v.price) continue;
    const w = words(p.title);
    if (seen.some(s => same(s, w))) continue;
    seen.push(w);
    const amount = v.price.amount / 10 ** digits(v.price.currency), rate = usd?.[v.price.currency.toLowerCase()];
    data.push({
      title: p.title, url, image, shop: v.seller?.name || new URL(url).hostname, amount, currency: v.price.currency, usd: rate ? amount / rate : null,
      sizes: (p.options || []).filter(o => /size/i.test(o.name)).flatMap(o => o.values.map(x => x.label)).slice(0, 12),
      facts: readListing(p.title, [p.description?.plain, p.description?.html, ...(p.metadata?.top_features || [])].filter(Boolean).join('. '), piece),
    });
  }
  const page = answer.pagination, out = { products: data, rates: usd, next: page?.has_next_page ? page.cursor : '' };
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  cache.set(key, { at: Date.now(), data: out });
  return out;
}
