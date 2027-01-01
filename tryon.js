// Server side: a picture of her in one of our looks. Off until the keys are set.
// Her photo is passed to OpenAI for this one picture; it is never written to disk or logged here.
import { IDEAS } from './pieces.js';
import { findProducts } from './shop.js';
import { searchFor, askCatalog } from './catalog.js';
const E = process.env;
// Both values are public by design: supabase.sql is what keeps each person's data private. Never put a secret key here.
const accounts = { url: (E.SUPABASE_URL || 'https://nuhdcibqevbokzkajdwo.supabase.co').replace(/\/+$/, ''), key: E.SUPABASE_ANON_KEY || 'sb_publishable_gZjj7MwVCcmFq3T2bT3oRQ_BPtfnA-N' };
// The sign-in button shows only while Google sign-in is really switched on in Supabase.
let google = { at: 0, on: false };
export async function signInConfig() {
  if (Date.now() - google.at > (google.on ? 6e5 : 3e4)) {
    const on = await fetch(accounts.url + '/auth/v1/settings', { headers: { apikey: accounts.key }, signal: AbortSignal.timeout(5000) }).then(r => r.ok ? r.json() : null).then(d => d ? !!d.external?.google : google.on).catch(() => google.on);
    google = { at: Date.now(), on };
  }
  return google.on ? accounts : null;
}
export const tryonReady = !!E.OPENAI_API_KEY;
const EACH = +E.TRYONS_PER_DAY || 3, ALL = +E.TRYONS_PER_DAY_TOTAL || 40;
const OPENAI = E.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const stop = (status, message) => { throw Object.assign(new Error(message), { status, friendly: true }); };
const day = { on: '', n: 0 };

// Only everyday, covered clothes.
export const covered = p => p.facts.right && !(p.facts.depth > 1) && !p.facts.crop && p.facts.length !== 'short' && !/lingerie|bikini|swim|sheer|see[- ]through|corset|bodysuit|night|bra\b|bralette/i.test(p.title);

// The browser sends an idea and a link; the picture itself always comes from our own search.
async function chosen({ idea, url, style = '' }, country, fit) {
  if (!IDEAS.some(p => p.name === idea)) stop(400, 'Bad request');
  let cursor = '';
  for (let page = 0; page < 2; page++) {
    const d = await findProducts({ piece: idea, country, cursor }, async part => { const q = searchFor({ piece: idea, country, fit, cursor, style: String(style), part }); return q && (await askCatalog(q)).json(); }), p = d.products.find(x => x.url.split('?')[0] === url);
    if (p) return p;
    if (!(cursor = d.next)) break;
  }
  stop(409, 'One of these pieces is no longer in the shop. Pick another look.');
}
const supa = (path, token, init = {}) => fetch(accounts.url + path, { ...init, signal: AbortSignal.timeout(10000), headers: { apikey: accounts.key, authorization: 'Bearer ' + token, 'content-type': 'application/json', ...init.headers } });

export async function tryOn(body, token) {
  if (!tryonReady) stop(503, 'AI try-on is not switched on yet.');
  if (!token) stop(401, 'Sign in with Google first.');
  if (body?.adult !== true) stop(400, 'Try-on is only for your own photo, if you are 18 or older.');
  const photo = /^data:image\/jpeg;base64,([\w+/=]+)$/.exec(body.photo || '')?.[1];
  if (!photo || !Array.isArray(body.pieces) || !body.pieces.length || body.pieces.length > 4) stop(400, 'Bad request');
  const who = await supa('/auth/v1/user', token);
  if (!who.ok) stop(401, 'Sign in with Google again.');
  const { id } = await who.json();

  const products = await Promise.all(body.pieces.map(p => chosen(p, String(body.country), String(body.fit || ''))));
  if (!products.every(covered)) stop(400, 'Try-on works with covered outfits only. Pick another look.');
  const since = new Date(Date.now() - 864e5).toISOString();
  const used = await supa(`/rest/v1/tryons?select=id&at=gte.${since}&limit=${EACH}`, token);
  if (!used.ok) stop(502, 'We could not check your daily limit. Try again in a moment.');
  if ((await used.json()).length >= EACH) stop(429, `You have used your ${EACH} pictures for today. Come back tomorrow.`);
  const today = new Date().toISOString().slice(0, 10);
  if (day.on !== today) Object.assign(day, { on: today, n: 0 });
  if (day.n >= ALL) stop(429, 'Everyone has used up today\'s pictures. Come back tomorrow.');

  const shots = await Promise.all(products.map(async p => {
    const u = new URL(p.image);
    if (u.hostname === 'cdn.shopify.com') u.searchParams.set('width', '900');
    const r = await fetch(u, { signal: AbortSignal.timeout(10000) });
    const type = r.headers.get('content-type')?.split(';')[0] || '';
    if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(type)) stop(502, 'A shop photo did not load. Try again.');
    return new Blob([await r.arrayBuffer()], { type });
  }));
  day.n++;
  const noted = await supa('/rest/v1/tryons', token, { method: 'POST', body: JSON.stringify({ user_id: id }), headers: { prefer: 'return=minimal' } });
  if (!noted.ok) stop(502, 'We could not check your daily limit. Try again in a moment.');

  const form = new FormData();
  form.append('model', E.OPENAI_IMAGE_MODEL || 'gpt-image-2');
  form.append('size', '1024x1536'); form.append('quality', 'medium'); form.append('output_format', 'jpeg');
  form.append('prompt', `The first image is an adult customer. The other images are shop photos, in order: ${products.map((p, i) => `${i + 1}. ${p.title}`).join('; ')}. `
    + 'Show the customer from the first image wearing exactly these pieces as one outfit, full length, standing naturally against a plain soft lilac studio wall in even light. '
    + 'Keep the customer\'s face, hair, skin tone, body shape and size exactly as in the first image: do not slim, reshape, lighten or beautify. Ignore the models in the shop photos and copy only the garments, with their real colour, print, length, neckline and sleeves. Fully clothed and modest. No text or logos.');
  form.append('image[]', new Blob([Buffer.from(photo, 'base64')], { type: 'image/jpeg' }), 'customer.jpg');
  shots.forEach((b, i) => form.append('image[]', b, `piece-${i + 1}.${b.type.split('/')[1]}`));
  const res = await fetch(OPENAI + '/images/edits', { method: 'POST', body: form, headers: { authorization: 'Bearer ' + E.OPENAI_API_KEY }, signal: AbortSignal.timeout(170000) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('try-on', res.status, out.error?.code); // never the photo
    stop(502, res.status === 400 ? 'The AI could not make this picture. Try a clear, full-length photo of just you.' : 'The AI did not answer. Try again in a few minutes.');
  }
  if (!out.data?.[0]?.b64_json) stop(502, 'The AI sent no picture. Try again.');
  return { image: 'data:image/jpeg;base64,' + out.data[0].b64_json };
}
