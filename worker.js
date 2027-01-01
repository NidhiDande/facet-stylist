// Cloudflare: answers /api/*. Everything else is a plain file, served by Cloudflare itself (see wrangler.jsonc).
import { api } from './api.js';

export default {
  fetch(request, env, ctx) {
    const recall = async (key, make) => {
      const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map(b => b.toString(16).padStart(2, '0')).join('');
      const at = new Request(new URL('/kept/' + hash, request.url)), kept = await caches.default.match(at);
      if (kept) return kept;
      const fresh = await make();
      ctx.waitUntil(caches.default.put(at, fresh.clone()));
      return fresh;
    };
    return api(request, { who: request.headers.get('cf-connecting-ip') || 'local', country: request.cf?.country, recall, ai: env.AI });
  },
};
