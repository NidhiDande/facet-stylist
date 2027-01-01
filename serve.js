// npm start, then open http://localhost:4173. Hosts can set PORT and HOST.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { api } from './api.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.wasm': 'application/wasm', '.task': 'application/octet-stream' };
const PORT = process.env.PORT || 4173, HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const BEHIND_PROXY = process.env.RENDER || process.env.TRUST_PROXY; // the host passes the visitor's address in a header

const kept = new Map();
async function recall(key, make) {
  let hit = kept.get(key);
  if (!hit || Date.now() - hit.at > 6e5) {
    if (kept.size > 400) kept.delete(kept.keys().next().value);
    kept.delete(key); kept.set(key, hit = { at: Date.now(), text: make().then(r => r.text()) });
    hit.text.catch(() => kept.delete(key));
  }
  return new Response(await hit.text, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      const post = req.method === 'POST', request = new Request(url, { method: req.method, headers: Object.entries(req.headers).filter(h => typeof h[1] === 'string'), ...(post ? { body: Readable.toWeb(req), duplex: 'half' } : {}) });
      const answer = await api(request, { who: (BEHIND_PROXY && req.headers['x-forwarded-for']?.split(',')[0].trim()) || req.socket.remoteAddress, country: req.headers['cf-ipcountry'], recall });
      return res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
    }
    const path = decodeURIComponent(url.pathname), file = normalize(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !types[extname(file)]) throw 0;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)], 'cache-control': path.startsWith('/vendor/') ? 'public, max-age=604800' : 'no-cache' }).end(body);
  } catch (e) { if (e && e.code !== 'ENOENT') console.error(e.message); if (!res.headersSent) res.writeHead(404); res.end('Not found'); }
}).listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT}`));
