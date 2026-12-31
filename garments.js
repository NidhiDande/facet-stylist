// Lays out the cut-out photos in clothes/ as one outfit, and dyes them.
import { CLOTHES } from './clothes.js';

// Each photo is grey. A dye filter maps that grey onto a colour and keeps the folds visible.
const MID = 225 / 255;
export function dyes(colours) {
  return Object.entries(colours).map(([slot, hex]) => {
    const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    const depth = .1 + .3 * (1 - (c[0] + c[1] + c[2]) / 3); // dark cloth needs more contrast
    const row = i => [0, 1, 2].map(j => j === i ? (c[i] / MID + depth).toFixed(3) : 0).join(' ') + ` 0 ${(-depth * MID).toFixed(3)}`;
    return `<filter id="dye-${slot}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0"/></filter>`;
  }).join('');
}

// Lengths in the drawing's units (the box is 300 by 330).
function height(p) {
  const has = k => p.detail.includes(k);
  if (p.kind === 'top') return p.tags.includes('crop') ? 88 : has('lapel') ? 126 : p.neck === 'collar' || p.sleeve === 'long' ? 118 : 108;
  return has('columnlong') || has('gown') ? 306 : has('maxi') ? 290 : has('mini') ? 180 : has('knee') ? 220 : 262;
}
const photo = (p, slot, x, y, w, h) => `<image href="clothes/${CLOTHES[p.name][0]}.webp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none" filter="url(#dye-${slot})"/>`;

// slots: one dye name per piece. width: gentle widening for her size range.
export function drawLook(look, slots, width) {
  const cx = 112, top = 12, out = [];
  let hem = 0;
  look.forEach((p, i) => {
    const [, w, h, waist] = CLOTHES[p.name];
    if (p.kind === 'top' || p.kind === 'dress') {
      const H = height(p), W = w / h * H * width;
      out.push([1, photo(p, slots[i], cx - W / 2, top, W, H)]);
      hem = top + H - (p.tags.includes('crop') ? 6 : 26);
    } else if (p.kind === 'bottom') {
      const k = 60 / waist, H = Math.min(h * k, 326 - hem), W = w * k * width;
      out.push([0, photo(p, slots[i], cx - W / 2, hem, W, H)]);
    } else {
      const W = p.kind === 'bag' ? 76 : 84, H = h / w * W;
      out.push([2, photo(p, slots[i], 296 - W, p.kind === 'bag' ? 150 - H : 318 - H, W, H)]);
    }
  });
  return out.sort((a, b) => a[0] - b[0]).map(o => o[1]).join('');
}

// A tailor's dress form for each body shape.
export function dressForm([s, b, w, h]) {
  const half = k => `C${70 + k * s} 34 ${70 + k * (s + 1)} 44 ${70 + k * b} 62C${70 + k * (b + 1)} 78 ${70 + k * w} 88 ${70 + k * w} 104C${70 + k * w} 122 ${70 + k * h} 128 ${70 + k * h} 152C${70 + k * h} 164 ${70 + k * (h - 4)} 170 ${70 + k * (h - 6)} 174`;
  const right = `M62 14H78V24${half(1)}H70V14Z`, left = `M70 14H62V24${half(-1)}H70Z`;
  return `<svg viewBox="0 0 140 212" aria-hidden="true"><path d="M70 172V202M46 207C52 200 88 200 94 207Z" fill="var(--pop)" stroke="var(--pop)" stroke-width="5" stroke-linecap="round"/><path d="${left}" fill="var(--deep)"/><path d="${right}" fill="var(--deep)" /><path d="${right}" fill="#000" opacity=".16"/><path d="M${70 - w} 104H${70 + w}" stroke="var(--pop)" stroke-width="4"/><rect x="60" y="8" width="20" height="8" rx="3" fill="var(--pop)"/></svg>`;
}
