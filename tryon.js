// Server side: a picture of her in one of our looks. Off until the keys are set.
// Her photo is passed to Cloudflare's AI for this one picture; it is never written to disk or logged here.
// Free: Workers AI gives every account a daily allowance, and on the free plan it stops there instead of charging.
import { IDEAS } from './pieces.js';
import { factsOf } from './shop.js';
import { searchFor, askCatalog } from './catalog.js';
import { covered } from './check.js';
import { HAIR } from './hair.js';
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
const MODEL = '@cf/black-forest-labs/flux-2-klein-4b', EACH = +E.TRYONS_PER_DAY || 5;
// On Cloudflare the AI comes with the site (the "ai" line in wrangler.jsonc). Elsewhere it needs an account id and a token.
export const tryonReady = ai => !!ai || !!(E.CLOUDFLARE_ACCOUNT_ID && E.CLOUDFLARE_AI_TOKEN);
async function draw(ai, form) {
  if (ai) { const r = new Response(form); return (await ai.run(MODEL, { multipart: { body: r.body, contentType: r.headers.get('content-type') } }))?.image; }
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${E.CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`, { method: 'POST', body: form, headers: { authorization: 'Bearer ' + E.CLOUDFLARE_AI_TOKEN }, signal: AbortSignal.timeout(90000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.errors?.[0]?.message || 'no answer'), { status: r.status });
  return d.result?.image;
}
const stop = (status, message) => { throw Object.assign(new Error(message), { status, friendly: true }); };

// The browser sends an idea and a link; the picture itself always comes from our own search.
async function chosen({ idea, url, style = '', colour = '', cursor = '', fit: own, cut = 0, shape = 0 }, country, fit) {
  const piece = IDEAS.find(p => p.name === idea);
  if (!piece || typeof url !== 'string' || url.length < 12) stop(400, 'Bad request');
  const clean = url.split('?')[0], tail = clean.slice(clean.lastIndexOf('/') + 1);
  for (const part of ['1', '2', '3']) {
    const q = searchFor({ piece: idea, country, fit: String(own ?? fit), cursor: String(cursor), style: String(style), colour: String(colour), part });
    const text = q && await askCatalog(q).then(r => r.text()).catch(() => '');
    if (!text || !text.includes(tail)) continue; // reading every answer in full would be slow
    const p = JSON.parse(text).result?.structuredContent?.products?.find(x => x.variants?.[0]?.url?.split('?')[0] === clean);
    const image = (p?.media || []).find(m => m.type === 'image')?.url;
    if (image) return { title: p.title, image, piece, cut: +cut || 0, shape: +shape || 0, facts: factsOf(p, piece) };
  }
  stop(409, 'One of these pieces is no longer in the shop. Pick another look.');
}
const supa = (path, token, init = {}) => fetch(accounts.url + path, { ...init, signal: AbortSignal.timeout(10000), headers: { apikey: accounts.key, authorization: 'Bearer ' + token, 'content-type': 'application/json', ...init.headers } });

const size = s => { const k = Math.min(1.5, Math.max(.45, s || .75)), r = n => Math.round(n / 16) * 16; return k < 1 ? [r(1024 * k), 1024] : [1024, r(1024 / k)]; };
export const wears = products => `Edit image 0. Change only her clothes: dress the woman in image 0 in ${products.map((p, i) => `the ${p.piece.name.toLowerCase()} from image ${i + 1}`).join(', ')}, replacing what she wears now. Everything else in image 0 stays exactly the same: her face, hair, skin tone, body shape, body size, pose, hands, camera distance and the room behind her. Do not slim, reshape, lighten or beautify her. Images ${products.length > 1 ? '1 to ' + products.length : '1'} show only the garments: copy their real colour, print, length, neckline and sleeves, fitted to her own body. Fully clothed. Realistic photo. No text.`;

// body: a form with photo (a small JPEG), adult, and either hair (one of our hairstyles) or pieces (JSON).
export async function tryOn(body, token, ai) {
  if (!tryonReady(ai)) stop(503, 'AI try-on is not switched on yet.');
  if (!token) stop(401, 'Sign in with Google first.');
  if (body.get('adult') !== 'true') stop(400, 'Try-on is only for your own photo, if you are 18 or older.');
  const photo = body.get('photo'), hair = HAIR.find(h => h.id === body.get('hair'));
  let pieces = [];
  try { pieces = JSON.parse(body.get('pieces') || '[]'); } catch {}
  if (!photo?.size || photo.size > 4e5 || photo.type !== 'image/jpeg' || (!hair && (!Array.isArray(pieces) || !pieces.length || pieces.length > 3))) stop(400, 'Bad request');
  const who = await supa('/auth/v1/user', token);
  if (!who.ok) stop(401, 'Sign in with Google again.');
  const { id } = await who.json();
  const since = new Date(Date.now() - 864e5).toISOString();
  const used = await supa(`/rest/v1/tryons?select=id&at=gte.${since}&limit=${EACH}`, token);
  if (!used.ok) stop(502, 'We could not check your daily limit. Try again in a moment.');
  if ((await used.json()).length >= EACH) stop(429, `You have used your ${EACH} pictures for today. Come back tomorrow.`);

  const products = hair ? [] : await Promise.all(pieces.map(p => chosen(p, String(body.get('country')), String(body.get('fit') || ''))));
  if (!products.every(covered)) stop(400, 'Try-on works with covered outfits only. Pick another look.');
  const shots = await Promise.all(products.map(async p => {
    const u = new URL(p.image);
    if (u.hostname !== 'cdn.shopify.com') stop(400, 'This shop\'s photo cannot be used. Pick another look.');
    // The AI takes pictures under 512 pixels. The top is cut off so it never sees the shop's model: it would draw her instead.
    const s = Math.min(3, Math.max(.3, p.shape || 0));
    if (p.cut > 0 && p.cut <= .6 && p.shape) { u.searchParams.set('width', String(Math.round(s > 1 ? 500 : 500 * s))); u.searchParams.set('height', String(Math.round(s > 1 ? 500 / s : 500))); u.searchParams.set('crop', 'bottom'); }
    else { u.searchParams.set('width', '500'); u.searchParams.set('height', '500'); }
    const r = await fetch(u, { headers: { accept: 'image/jpeg,image/png' }, signal: AbortSignal.timeout(10000) });
    if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) stop(502, 'A shop photo did not load. Try again.');
    return r.blob();
  }));
  const noted = await supa('/rest/v1/tryons', token, { method: 'POST', body: JSON.stringify({ user_id: id }), headers: { prefer: 'return=minimal' } });
  if (!noted.ok) stop(502, 'We could not check your daily limit. Try again in a moment.');

  const form = new FormData();
  form.append('prompt', hair
    ? `Edit image 0. Change only her hairstyle to: ${hair.name.toLowerCase()}. ${hair.ask} Keep her natural hair colour, face, skin tone, expression, clothes and the background exactly the same: do not slim, reshape, lighten or beautify her. Realistic hair, natural light. No text.`
    : wears(products));
  // The picture keeps the shape of her own photo.
  const [w, h] = size(+body.get('shape'));
  form.append('width', String(w)); form.append('height', String(h));
  form.append('input_image_0', photo, 'her.jpg');
  shots.forEach((b, i) => form.append(`input_image_${i + 1}`, b, `piece-${i + 1}`));
  const image = await draw(ai, form).catch(e => {
    console.error('try-on', e.status || e.name, String(e.message).slice(0, 120)); // never the photo
    if (e.status === 429 || /neuron|allocation|quota|limit|4006|3036/i.test(e.message)) stop(429, 'Everyone has used up today\'s free pictures. Come back tomorrow.');
    if (/flag|nsfw|safety|content/i.test(e.message)) stop(400, 'The AI could not use this photo. Try a clear photo of just you.');
    stop(502, 'The AI did not answer. Try again in a few minutes.');
  });
  if (!image) stop(502, 'The AI sent no picture. Try again.');
  return `data:image/${image.startsWith('iVBOR') ? 'png' : 'jpeg'};base64,${image}`;
}
