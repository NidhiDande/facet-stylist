# Facet
A women's stylist that matches face and body together, inside limits the wearer sets.

Run: `npm start`, then open http://localhost:4173. Test: `npm test`. No install needed (Node 20+). Behind a proxy, set `NODE_USE_ENV_PROXY=1`.

To put it online, use any host that runs Node, start with `npm start`. Before launch, host your own agent profile and set `UCP_PROFILE_URL` (Shopify's example profile is for trying things out). On Render, leave settings as they are. On another host behind a load balancer, set `TRUST_PROXY=1` so the search limit counts each visitor separately.

- `data.js`: themes, body shapes, icons, colours, limits
- `pieces.js`: the sample wardrobe, one tagged line per piece. A shop's catalogue would replace it
- `engine.js`: matching. Limits are absolute; face and body only change the order
- `shop.js` (server), `check.js`, `shopping.js`, `countries.js`: real products from Shopify's Global Catalog, checked against her rules, priced in her currency
- `measure.js`, `calibration.js`, `face.js`: photo to seven ratios, on the device
- `clothes/`, `clothes.js`: AI-generated garment photos, cut out in greyscale so any colour can be dyed on
- `garments.js`: lays out and dyes an outfit
- `vendor/`: MediaPipe Tasks Vision and the Face Landmarker model, by Google (Apache 2.0, see LICENSE)

`calibration.js` holds averages measured on FairFace (Karkkainen and Joo, CC BY 4.0). The themes, body rules and icon positions are editorial judgement, not data.
