// Makes sure "See it on me" shows her: hides the shop's models from the AI, and puts her own face back afterwards.
import { findFace } from './face.js';
const load = async src => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); return c; };

// How much to cut off the top of a shop photo so the model's head is gone, and the shape of what is left (width / height).
export async function headless(image, kind) {
  try {
    const u = new URL(image); u.searchParams.set('width', '600');
    const pic = await load(u.href), f = await findFace(pic);
    if (!f) return { cut: 0, shape: pic.width / pic.height };
    const tall = f.chin - f.top, cut = Math.min(.6, Math.max(0, (f.chin + tall * (kind === 'bottom' ? 1.6 : .08)) / pic.height));
    return { cut, shape: pic.width / (pic.height * (1 - cut)) };
  } catch { return { cut: 0, shape: 0 }; }
}

// Turn, size and place: lines up two points of one picture with two points of another.
export function align([a, b], [c, d]) {
  const x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], n = x * x + y * y;
  const p = (u * x + v * y) / n, q = (v * x - u * y) / n;
  return { p, q, e: c[0] - p * a[0] + q * a[1], f: c[1] - q * a[0] - p * a[1], size: Math.hypot(p, q) };
}
const middle = f => [(f.eyes[0][0] + f.eyes[1][0]) / 2, (f.eyes[0][1] + f.eyes[1][1]) / 2];
// Did the AI keep her where she was? If not, it drew somebody else, and her face must not go on that body.
export function samePerson(her, hers, made, its) {
  const k = made.height / her.height, a = middle(hers), b = middle(its), size = (its.chin - its.top) / ((hers.chin - hers.top) * k);
  return size > .75 && size < 1.33 && Math.hypot(a[0] * k - b[0], a[1] * k - b[1]) < (hers.chin - hers.top) * k * .9;
}
// An edit of her photo keeps her room. Somebody new comes with a new backdrop, even when the face lands in the same place.
export function roomGap(a, b, w, h) { // two small pictures of the same size; 0 is the same, over 30 is another place
  let sum = 0, n = 0;
  const at = (d, x, y, c) => { let t = 0, k = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < w && Y < h) { t += d[(Y * w + X) * 4 + c]; k++; } } return t / k; };
  for (let y = 0; y < h * .85; y++) for (let x = 0; x < w; x++) if (x < w * .14 || x >= w * .86) { for (let c = 0; c < 3; c++) sum += Math.abs(at(a, x, y, c) - at(b, x, y, c)); n += 3; }
  return sum / n;
}
const small = pic => { const c = document.createElement('canvas'); c.width = 36; c.height = 48; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, 36, 48); return g.getImageData(0, 0, 36, 48).data; };
// herPhoto: her own photo. picture: what the AI made. Gives back the picture with her real face, or null when it is not her.
export async function keepHer(herPhoto, picture, hair = false) {
  const her = await load(herPhoto), made = await load(picture), hers = await findFace(her), its = await findFace(made);
  if (!hers) return picture; // turned away or hidden: there is no face to put back
  if (!its || (!hair && (!samePerson(her, hers, made, its) || roomGap(small(her), small(made), 36, 48) > 30))) return null;
  const m = align([middle(hers), hers.mouth], [middle(its), its.mouth]), w = made.width, h = made.height;
  const layer = document.createElement('canvas'), g = layer.getContext('2d'); layer.width = w; layer.height = h;
  g.setTransform(m.p, m.q, -m.q, m.p, m.e, m.f); g.imageSmoothingQuality = 'high'; g.drawImage(her, 0, 0);
  // A soft-edged mask in the shape of her face, a little inside its edge, so no outline shows.
  const mask = document.createElement('canvas'), k = mask.getContext('2d'); mask.width = w; mask.height = h;
  const soft = (its.right - its.left) * .07, cx = (its.left + its.right) / 2, cy = (its.top + its.chin) / 2;
  k.shadowColor = '#000'; k.shadowBlur = soft * 2; k.shadowOffsetX = w * 2; k.beginPath(); // drawn off the page, so only its soft shadow lands (Safari has no blur filter)
  for (const [x, y] of hers.oval) { const X = m.p * x - m.q * y + m.e, Y = m.q * x + m.p * y + m.f; k.lineTo(cx + (X - cx) * .9 - w * 2, cy + (Y - cy) * .9); }
  k.fill();
  g.setTransform(1, 0, 0, 1, 0, 0);
  match(g, made.getContext('2d'), mask.getContext('2d'), w, h);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0);
  const out = made.getContext('2d'); out.drawImage(layer, 0, 0);
  return made.toDataURL('image/jpeg', .93);
}
// Her face in the light of the new picture: only the overall brightness is matched, never the shade of her skin.
function match(g, made, mask, w, h) {
  const a = g.getImageData(0, 0, w, h), b = made.getImageData(0, 0, w, h).data, m = mask.getImageData(0, 0, w, h).data;
  let x = 0, y = 0;
  for (let i = 0; i < m.length; i += 4) if (m[i + 3] > 200) { x += a.data[i] + a.data[i + 1] + a.data[i + 2]; y += b[i] + b[i + 1] + b[i + 2]; }
  const by = x ? Math.min(1.1, Math.max(.9, y / x)) : 1;
  for (let i = 0; i < m.length; i += 4) for (let c = 0; c < 3; c++) a.data[i + c] *= by;
  g.putImageData(a, 0, 0);
}
