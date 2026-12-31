// npm start, then open http://localhost:4173. Hosts can set PORT and HOST.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findProducts } from './shop.js';
import { signInConfig, tryonReady, tryOn } from './tryon.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.wasm': 'application/wasm', '.task': 'application/octet-stream' };
const PORT = process.env.PORT || 4173, HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');

// A soft brake so one visitor cannot use up the shared search allowance.
const visits = new Map();
const BEHIND_PROXY = process.env.RENDER || process.env.TRUST_PROXY; // the host passes the visitor's address in a header
setInterval(() => visits.clear(), 60000).unref();
function tooMany(req) {
  const who = (BEHIND_PROXY && req.headers['x-forwarded-for']?.split(',')[0].trim()) || req.socket.remoteAddress, n = (visits.get(who) || 0) + 1;
  visits.set(who, n);
  return n > (process.env.SEARCHES_PER_MINUTE || 150);
}
const json = (res, code, body) => res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(body));

async function bodyOf(req, max) {
  const parts = []; let size = 0;
  for await (const b of req) { if ((size += b.length) > max) throw Object.assign(new Error('That photo is too big.'), { status: 413, friendly: true }); parts.push(b); }
  try { return JSON.parse(Buffer.concat(parts)); } catch { throw Object.assign(new Error('Bad request'), { status: 400, friendly: true }); }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/config') { const accounts = await signInConfig(); return json(res, 200, { accounts, tryon: !!accounts && tryonReady }); }
  if (url.pathname === '/api/tryon') {
    if (req.method !== 'POST') return json(res, 405, { error: 'Bad request' });
    if (tooMany(req)) return json(res, 429, { error: 'Too many tries. Wait a minute and try again.' });
    try { return json(res, 200, await tryOn(await bodyOf(req, 3e6), /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1])); }
    catch (e) { if (!e.friendly) console.error('try-on', e.name, e.message); return json(res, e.status || 502, { error: e.friendly ? e.message : 'The picture could not be made. Try again in a moment.' }); }
  }
  if (url.pathname === '/api/shop') {
    if (!url.searchParams.has('piece')) return json(res, 200, { ready: true });
    if (tooMany(req)) return json(res, 429, { error: 'Too many searches. Wait a minute and try again.' });
    try {
      const q = url.searchParams;
      return json(res, 200, await findProducts({ piece: q.get('piece'), country: q.get('country') || '', fit: q.get('fit') || '', cursor: q.get('cursor') || '' }));
    } catch (e) {
      if (!e.status) console.error(e);
      return json(res, e.status || 502, { error: 'The shops did not answer. Try again in a moment.' });
    }
  }
  try {
    const path = decodeURIComponent(url.pathname), file = normalize(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !types[extname(file)]) throw 0;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)], 'cache-control': path.startsWith('/vendor/') ? 'public, max-age=604800' : 'no-cache' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT}`));
