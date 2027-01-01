// The site's own API, in web-standard form, so it runs the same on Node (serve.js) and Cloudflare (worker.js).
import { searchFor, heroSearch, direct, askCatalog } from './catalog.js';
import { signInConfig, tryonReady, tryOn } from './tryon.js';

// A soft brake so one visitor cannot use up the shared search allowance.
let visits = new Map(), since = 0;
function tooMany(who) {
  if (Date.now() - since > 60000) { visits = new Map(); since = Date.now(); }
  const n = (visits.get(who) || 0) + 1; visits.set(who, n);
  return n > (+process.env.SEARCHES_PER_MINUTE || 600);
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const friendly = (status, message) => Object.assign(new Error(message), { status, friendly: true });
async function bodyOf(request, max) {
  if (+request.headers.get('content-length') > max) throw friendly(413, 'That photo is too big.');
  const text = await request.text();
  if (text.length > max) throw friendly(413, 'That photo is too big.');
  try { return JSON.parse(text); } catch { throw friendly(400, 'Bad request'); }
}

// who: the visitor's address. recall(key, make) may keep an answer for ten minutes, the longest prices may be kept.
export async function api(request, { who, country, recall }) {
  const url = new URL(request.url);
  if (url.pathname === '/api/config') { const accounts = await signInConfig(); return json({ ...(/^[A-Z]{2}$/.test(country || '') ? { country } : {}), accounts, tryon: !!accounts && tryonReady }); }
  if (url.pathname === '/api/tryon') {
    if (request.method !== 'POST') return json({ error: 'Bad request' }, 405);
    if (tooMany(who)) return json({ error: 'Too many tries. Wait a minute and try again.' }, 429);
    try { return json(await tryOn(await bodyOf(request, 3e6), /^Bearer (\S+)$/.exec(request.headers.get('authorization') || '')?.[1])); }
    catch (e) { if (!e.friendly) console.error('try-on', e.name, e.message); return json({ error: e.friendly ? e.message : 'The picture could not be made. Try again in a moment.' }, e.status || 502); }
  }
  if (url.pathname === '/api/shop') {
    const hero = url.searchParams.get('hero');
    if (!url.searchParams.has('piece') && hero === null) return json({ ready: true });
    const search = hero !== null ? heroSearch(hero) : searchFor(Object.fromEntries(url.searchParams));
    if (!search) return json({ error: 'Bad request' }, 400);
    if (tooMany(who)) return json({ error: 'Too many searches. Wait a minute and try again.' }, 429);
    try { return await recall(JSON.stringify(search), async () => new Response((await askCatalog(search)).body, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=600' } })); }
    catch (e) { console.error('shop', e.message); return json({ error: 'The shops did not answer. Try again in a moment.', direct: direct(search) }, 502); }
  }
  return json({ error: 'Not found' }, 404);
}
