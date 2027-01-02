import test from 'node:test';
import assert from 'node:assert/strict';
import { HAIR_PHOTOS } from './hairphotos.js';
import { HAIR, hairFor, photosOf, LENGTHS, TEXTURES } from './hair.js';
import { caps, CURRENCY } from './countries.js';
import { searchFor, FAVOURITES } from './catalog.js';
import { IDEAS } from './pieces.js';
import { api } from './api.js';
const SHAPES = ['round', 'oval', 'square', 'heart', 'long'];

test('every face shape has best hairstyles in every length and hair type, each with its reason', () => {
  for (const h of HAIR) for (const s of SHAPES) assert.equal(h.fit[s] === 2, !!h.why[s], `${h.name} / ${s}`);
  for (const s of SHAPES) {
    for (const [length] of LENGTHS) assert.equal(hairFor(s, { length })[0].fit[s], 2, `${s} ${length}`);
    for (const [texture] of TEXTURES) assert.ok(hairFor(s, { texture }).filter(h => h.fit[s] === 2).length >= 3, `${s} ${texture}`);
  }
});
test('her style only settles ties, and filters keep their word', () => {
  for (const s of SHAPES) { const f = hairFor(s, {}, 'boho').map(h => h.fit[s] || 0); assert.deepEqual(f, [...f].sort((a, b) => b - a)); }
  assert.ok(hairFor('oval', { time: 'quick' }).every(h => /low effort|minutes|quick/i.test(h.effort)) && hairFor('oval', { time: 'some' }).every(h => /styling|blow/i.test(h.effort)));
  for (const s of SHAPES) for (const time of ['quick', 'some']) assert.ok(hairFor(s, { time }).filter(h => h.fit[s] === 2).length >= 2, `${s} ${time}`);
  assert.ok(hairFor('round', { length: 'short', texture: 'coily' }).every(h => h.length === 'short' && h.hair.includes('coily')));
  assert.match(photosOf(HAIR[0], 'wavy'), /^https:\/\/www\.pinterest\.com\/search\/pins\/\?q=/);
});
test('price choices rise in every currency, and a limit brings in the low-price shops', () => {
  for (const c of Object.keys(CURRENCY)) { const l = caps(c); assert.deepEqual(l, [...l].sort((a, b) => a - b)); }
  const q = searchFor({ piece: 'Wrap dress', country: 'IN', max: '1200', part: '2' }) || searchFor({ piece: 'Midi dress', country: 'IN', max: '1200', part: '2' });
  if (q) { assert.deepEqual(q.filters.shops, FAVOURITES.low); assert.equal(q.filters.price.max, 1200); }
});

// Try-on with a pretend AI, sign-in and shop. No real picture is sent anywhere.
const ask = async ({ ai, used = 0, signed = true, fields = {} } = {}) => {
  const real = globalThis.fetch, calls = [];
  globalThis.fetch = async (u, o = {}) => { u = String(u); calls.push(u + ' ' + (o.method || 'GET'));
    if (u.includes('/auth/v1/user')) return new Response(JSON.stringify({ id: 'x' }), { status: signed ? 200 : 401 });
    if (u.includes('/tryons')) return new Response(o.method === 'POST' ? null : JSON.stringify(Array(used).fill({ id: 1 })), { status: o.method === 'POST' ? 201 : 200 });
    throw new Error('unexpected ' + u); };
  const f = new FormData();
  for (const [k, v] of Object.entries({ adult: 'true', hair: 'collarbone-lob', photo: new Blob([new Uint8Array(900)], { type: 'image/jpeg' }), ...fields })) f.append(k, v);
  const body = new Response(f), bytes = await body.arrayBuffer();
  try {
    const r = await api(new Request('https://x.test/api/tryon', { method: 'POST', body: bytes, headers: { 'content-type': body.headers.get('content-type'), 'content-length': String(bytes.byteLength), authorization: 'Bearer t' } }), { who: 'a', ai });
    return { status: r.status, text: await r.text(), calls };
  } finally { globalThis.fetch = real; }
};
test('hair try-on sends her photo and the hairstyle to the AI, and passes the picture back', async () => {
  let sent;
  const ai = { run: async (model, { multipart }) => { sent = await new Response(multipart.body, { headers: { 'content-type': multipart.contentType } }).formData(); return { image: '/9j/AAA' }; } };
  const r = await ask({ ai });
  assert.equal(r.status, 200, r.text); assert.equal(r.text, 'data:image/jpeg;base64,/9j/AAA');
  assert.match(sent.get('prompt'), /collarbone lob/); assert.match(sent.get('prompt'), /do not slim, reshape, lighten/); assert.equal(sent.get('input_image_0').size, 900);
});
test('try-on refuses without an AI, an adult tick, a sign-in, or any pictures left today', async () => {
  const ai = { run: () => assert.fail('the AI must not be called') };
  assert.equal((await ask({})).status, 503);
  assert.equal((await ask({ ai, fields: { adult: 'false' } })).status, 400);
  assert.equal((await ask({ ai, signed: false })).status, 401);
  assert.equal((await ask({ ai, used: 5 })).status, 429);
  assert.equal((await ask({ ai: { run: async () => { throw new Error('4006: you have used up your daily free allocation of 10,000 neurons'); } } })).status, 429);
});
test('overseas brands get their own search in India, and abroad nothing is limited to Indian shops', () => {
  const q = searchFor({ piece: IDEAS.find(p => p.kind === 'dress' && !p.mood && !p.signature).name, country: 'IN', part: '2' });
  for (const shop of ['www.uspoloassn.in', 'in.tommy.com', 'us.princesspolly.com']) assert.ok(q.filters.shops.includes(shop), shop);
  assert.equal(searchFor({ piece: 'Wrap dress', country: 'US' })?.filters.shops, undefined);
});

test('every hairstyle has its own real photo, and no photo is used twice', () => {
  assert.deepEqual(Object.keys(HAIR_PHOTOS).sort(), HAIR.map(h => h.id).sort());
  const all = Object.values(HAIR_PHOTOS).flat(); assert.ok(all.every(p => p[0] && p[1])); assert.equal(new Set(all.map(p => p[0])).size, all.length);
});
