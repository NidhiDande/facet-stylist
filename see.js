// Reads the main colour of a piece from the shop's photo, on her device, for shops that do not name it.
import { lab } from './colour.js';
// Where the piece sits in the picture: [left, right, top, bottom].
const SPOT = { top: [.3, .7, .28, .6], dress: [.34, .66, .28, .75], bottom: [.34, .66, .45, .82], shoe: [.06, .94, .1, .94], bag: [.12, .88, .2, .92] };
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function family([L, a, b]) {
  const C = Math.hypot(a, b), h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
  if (L < 24 && C < 12) return 'black';
  if (C < 7) return L > 82 ? 'white' : L < 32 ? 'black' : 'grey';
  if (L > 86 && C < 16 && h > 60 && h < 120) return 'white';
  if (h < 20 || h >= 340) return L < 38 ? 'burgundy' : L < 52 && C > 45 ? 'red' : 'pink';
  if (h < 42) return L < 34 ? (C > 24 ? 'burgundy' : 'brown') : C > 48 && L < 58 ? 'red' : C < 26 ? (L < 55 ? 'brown' : 'pink') : L > 62 ? 'pink' : 'orange';
  if (h < 72) return L < 46 ? 'brown' : C > 42 ? 'orange' : 'beige';
  if (h < 100) return L < 38 ? 'brown' : C > 38 ? 'yellow' : 'beige';
  if (h < 170) return C < 12 && L < 60 ? 'grey' : 'green';
  if (h < 225) return 'teal';
  if (h < 285) return L < 30 ? 'navy' : C < 9 ? 'grey' : 'blue';
  if (h < 325) return L < 26 ? 'navy' : 'purple';
  return L < 36 ? 'burgundy' : 'pink';
}
const skin = ([L, a, b]) => { const C = Math.hypot(a, b), h = Math.atan2(b, a) * 180 / Math.PI; return L > 30 && L < 88 && C > 13 && C < 38 && h > 35 && h < 75; };
// data: the pixels of a small copy. Returns { colour, sure } with sure from 0 to 1.
export function readColour(data, w, h, kind) {
  const at = (x, y) => lab([0, 1, 2].map(c => data[(y * w + x) * 4 + c])), edge = [];
  for (let y = 0; y < h; y += 2) edge.push(at(0, y), at(w - 1, y));
  for (let x = 0; x < w; x += 2) edge.push(at(x, 0));
  const [l, r, t, b] = SPOT[kind], votes = {}, skins = {};
  let n = 0;
  for (let y = Math.floor(t * h); y < b * h; y++) for (let x = Math.floor(l * w); x < r * w; x++) {
    const p = at(x, y);
    if (edge.filter(e => far(e, p) < 9).length > edge.length * .12) continue; // the backdrop
    const pile = skin(p) ? skins : votes, f = family(p);
    pile[f] = (pile[f] || 0) + 1; n++;
  }
  const size = o => Object.values(o).reduce((a, c) => a + c, 0), use = size(votes) > n * .3 ? votes : Object.fromEntries([...new Set([...Object.keys(votes), ...Object.keys(skins)])].map(k => [k, (votes[k] || 0) + (skins[k] || 0)]));
  const [best, count] = Object.entries(use).sort((x, y) => y[1] - x[1])[0] || ['', 0];
  return n < (r - l) * (b - t) * w * h * .06 ? { colour: '', sure: 0 } : { colour: best, sure: count / size(use) };
}
const known = new Map();
const small = (image, width) => { const u = new URL(image); if (u.hostname === 'cdn.shopify.com') u.searchParams.set('width', width); return u.href; };
// Fills facts.seen on pieces whose shop names no colour. Gives up quietly: a slow or blocked photo only means no colour.
export async function seeColours(products, wait = 2500) {
  await Promise.race([new Promise(ok => setTimeout(ok, wait)), Promise.all(products.filter(p => !p.facts.colour && p.facts.seen === undefined).map(async p => {
    if (!known.has(p.image)) known.set(p.image, (async () => {
      const img = new Image(); img.crossOrigin = 'anonymous'; img.src = small(p.image, 64); await img.decode();
      const c = document.createElement('canvas'), w = c.width = 48, h = c.height = Math.max(8, Math.min(96, Math.round(48 * img.naturalHeight / img.naturalWidth))), g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, w, h);
      return readColour(g.getImageData(0, 0, w, h).data, w, h, SPOT[p.kind] ? p.kind : 'top');
    })().catch(() => ({ colour: '', sure: 0 })));
    const r = await known.get(p.image);
    p.facts.seen = r.sure >= .6 ? r.colour : '';
    p.facts.busy = ['shoe', 'bag'].includes(p.kind) && !!r.colour && r.sure < .34; // many colours at once: treat as a print
  }))]);
}
