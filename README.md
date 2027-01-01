# Facet
A women's stylist that matches face and body together, inside limits the wearer sets.

Run: `npm start`, then open http://localhost:4173. Test: `npm test`. No install needed (Node 20+). Behind a proxy, set `NODE_USE_ENV_PROXY=1`.

To put it online, use any host that runs Node, start with `npm start`. Before launch, host your own agent profile and set `UCP_PROFILE_URL` (Shopify's example profile is for trying things out). On Render, leave settings as they are. On another host behind a load balancer, set `TRUST_PROXY=1` so the search limit counts each visitor separately.

- `data.js`: themes, body shapes, icons, colours, limits
- `pieces.js`: the sample wardrobe, one tagged line per piece. A shop's catalogue would replace it
- `engine.js`: matching. Limits are absolute; face and body only change the order
- `shop.js` (server), `check.js`, `shopping.js`, `countries.js`: real products from Shopify's Global Catalog, checked against her rules, priced in her currency. `FAVOURITES` in `shop.js` lists the shops searched first in each country
- `colour.js`: skin colour from the photo, and the palette for it
- `signatures.js`, `basics.js`, `kurtis.js`: pieces that belong to one style; `styleguide.js`: what each style means
- `measure.js`, `calibration.js`, `face.js`: photo to seven ratios, on the device
- `vendor/`: MediaPipe Tasks Vision and the Face Landmarker model, by Google (Apache 2.0, see LICENSE)

`calibration.js` holds averages measured on FairFace (Karkkainen and Joo, CC BY 4.0). The themes, body rules and icon positions are editorial judgement, not data.

## Accounts and AI try-on
Google sign-in appears by itself once the Google provider is on in Supabase (run `supabase.sql` once first, and add the site address to the redirect list). To use another project, set `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the publishable key, never the secret one) on the host.

"See it on me" stays hidden until this is set on the host:
- AI try-on (outfits and hairstyles) uses Cloudflare Workers AI. On Cloudflare it works by itself. On another host set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_AI_TOKEN` (a token with the Workers AI permission). The free plan stops at its daily allowance and does not charge. Optional: `TRYONS_PER_DAY` (3 each).

Files: `account.js` (sign-in and sync), `saved.js` (saved looks and the try-on window), `tryon.js` (server side of try-on).

## Hosting
Cloudflare Workers (free): connect this repository under Workers & Pages, or run `npx wrangler deploy`. Settings are in `wrangler.jsonc`; `worker.js` answers `/api/*` and Cloudflare serves the files. Any Node 22 host also works with `npm start` (`serve.js`). Both share `api.js`. The browser, not the server, reads product listings (`shop.js`), which keeps requests inside the free plan's 10 ms.

