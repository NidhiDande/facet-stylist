// Reads skin colour from a photo, on her device, and turns it into a palette.
// A phone photo shifts colour with the light, so this is a starting point she can correct.
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
export function lab([r, g, b]) {
  const [R, G, B] = [r, g, b].map(lin), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = f((.4124 * R + .3576 * G + .1805 * B) / .95047), y = f(.2126 * R + .7152 * G + .0722 * B), z = f((.0193 * R + .1192 * G + .9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const middle = list => list.sort((a, b) => a - b)[list.length >> 1];
// Forehead, both cheeks and the sides of the nose: no lips, brows, lenses or hair.
const SPOTS = [151, 9, 50, 280, 205, 425, 187, 411];
export function readSkin(context, face, width, height) {
  const size = Math.max(3, Math.round(Math.abs(face[454].x - face[234].x) * width * .035)), spots = [];
  for (const i of SPOTS) {
    const x = Math.round(face[i].x * width - size), y = Math.round(face[i].y * height - size);
    if (x < 0 || y < 0 || x + 2 * size >= width || y + 2 * size >= height) continue;
    const d = context.getImageData(x, y, 2 * size, 2 * size).data, ch = [[], [], []];
    for (let j = 0; j < d.length; j += 4) for (let c = 0; c < 3; c++) ch[c].push(d[j + c]);
    spots.push(ch.map(middle));
  }
  if (spots.length < 3) return null;
  // The middle half by brightness leaves out shine and shadow.
  const sorted = spots.map(rgb => ({ rgb, L: lab(rgb)[0] })).sort((a, b) => a.L - b.L), cut = Math.floor(sorted.length / 4), kept = sorted.slice(cut, sorted.length - cut);
  const rgb = [0, 1, 2].map(c => Math.round(kept.reduce((s, k) => s + k.rgb[c], 0) / kept.length));
  return { rgb, spread: sorted.at(-1).L - sorted[0].L };
}

// How deep, and which undertone. Averages every photo she has added, because light changes each one.
export const DEPTHS = [['light', 'Light', '#f0cdb4'], ['medium', 'Wheatish', '#d3a27c'], ['tan', 'Tan', '#a87048'], ['deep', 'Deep', '#6b4128']];
export const UNDERTONES = [['warm', 'Warm'], ['neutral', 'Neutral'], ['cool', 'Cool']];
const hue = l => Math.atan2(l[2], l[1]) * 180 / Math.PI, mean = (list, k) => list.reduce((s, l) => s + l[k], 0) / list.length;
export function skinFrom(rgbs) {
  const labs = rgbs.map(lab), l = [0, 1, 2].map(k => mean(labs, k)), hues = labs.map(hue), h = hue(l);
  const ita = Math.atan2(l[0] - 50, l[2]) * 180 / Math.PI;
  const apart = Math.max(...hues) - Math.min(...hues) > 8 || Math.max(...labs.map(x => x[0])) - Math.min(...labs.map(x => x[0])) > 12;
  return { depth: ita > 41 ? 'light' : ita > 10 ? 'medium' : ita > -25 ? 'tan' : 'deep', under: h > 55 ? 'warm' : h < 41 ? 'cool' : 'neutral', rgb: [0, 1, 2].map(c => Math.round(mean(rgbs, c))), apart };
}
// name | hex | family in check.js | depths it is strongest on (l m t d)
const SHADES = {
  warm: `Mustard|#d9a021|yellow|mtd,Rust|#b5532a|orange|mtd,Olive green|#6b7332|green|lmtd,Coral|#f0785a|orange|lm,Peach|#f7b58f|orange|ld,Red|#b8301f|red|mtd,Teal|#1f7a78|teal|lmtd,Maroon|#7a1f2b|burgundy|lmtd,Brown|#6b4128|brown|l,Emerald green|#0f7a52|green|td,Orange|#e8742a|orange|td`,
  cool: `Lavender|#b9a4e3|purple|lmd,Royal blue|#2b4fb8|blue|mtd,Navy blue|#1e2b52|navy|lmt,Fuchsia pink|#c2257e|pink|mtd,Rose pink|#e58aa9|pink|lm,Plum|#6a2750|burgundy|lmtd,Emerald green|#0f7a52|green|mtd,Powder blue|#aecbe8|blue|ld,Wine|#6e1b35|burgundy|lt,Purple|#6b3fa0|purple|td`,
  neutral: `Dusty pink|#c98a91|pink|lm,Teal|#1f7a78|teal|lmtd,Jade green|#3d9b7a|green|lmtd,Burgundy|#8a2c40|burgundy|lmtd,Denim blue|#4f739e|blue|lmt,Lilac|#c3aedd|purple|lmd,Cobalt blue|#2648a8|blue|td,Terracotta|#c0613f|orange|mtd,Sage green|#9bae8e|green|lm,Red|#c8352b|red|td,Mustard|#d9a021|yellow|td`,
};
const BASE = { warm: [['Cream', '#f5ead2', 'white'], ['Camel', '#bb8a55', 'beige'], ['Brown', '#5b3523', 'brown']], cool: [['White', '#ffffff', 'white'], ['Grey', '#8b90a0', 'grey'], ['Navy', '#1e2b52', 'navy']], neutral: [['Ivory', '#f6f1e4', 'white'], ['Taupe', '#a49382', 'beige'], ['Black', '#1b1a1d', 'black']] };
const LESS = { warm: ['grey', 'purple'], cool: ['orange', 'yellow'], neutral: [] };
const METAL = { warm: 'Gold', cool: 'Silver', neutral: 'Gold or silver' };
const shade = ([name, hex, family]) => ({ name, hex, family });
export function palette({ depth, under }) {
  const best = SHADES[under].split(',').map(r => r.split('|')).filter(r => r[3].includes(depth[0])).map(shade);
  return { best, base: BASE[under].map(shade), less: LESS[under], metal: METAL[under] };
}
export const SHADE_NAMES = new Set(Object.values(SHADES).flatMap(s => s.split(',').map(r => r.split('|')[0])));
// Lower is better. No colour is ever hidden: this only changes the order.
export function colourFit(family, skin, kind) {
  if (!skin || !family) return 0;
  const p = palette(skin), near = ['top', 'dress'].includes(kind) ? 1 : .5;
  return near * (p.best.some(c => c.family === family) ? -1.2 : p.base.some(c => c.family === family) ? -.5 : p.less.includes(family) ? 3 : 0);
}
