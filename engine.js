import { TRAITS, WEIGHTS, STYLES, ICONS, SHAPES } from './data.js';
import { PIECES } from './pieces.js';
import { CALIBRATION, SMILING } from './calibration.js';
const clamp = v => Math.max(0, Math.min(1, v));

// Raw ratios to 0..1 traits: .5 is the reference average, two spreads out reaches the end.
export const toTraits = (raw, smiling = false) => Object.fromEntries(TRAITS.map(({ id }) => {
  const [mean, sd] = (smiling ? SMILING : CALIBRATION)[id];
  return [id, clamp(.5 + (raw[id] - mean) / sd / 4)];
}));

// Averaging seven traits pulls everyone to the middle, so stretch the result back out.
export function position(traits) {
  const axis = w => clamp(.5 + 1.8 * Object.entries(w).reduce((s, [id, k]) => s + k * (traits[id] - .5), 0));
  return { x: axis(WEIGHTS.x), y: axis(WEIGHTS.y) };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Every theme, closest to her features first.
export function rankStyles(traits) {
  const at = position(traits);
  return STYLES.map(s => ({ style: s, d: dist(at, s) })).sort((a, b) => a.d - b.d);
}

export function matchIcons(at, count = 3) {
  return ICONS.map(i => ({ ...i, d: dist(at, i) })).sort((a, b) => a.d - b.d).slice(0, count);
}

// Her limits are absolute: a piece that breaks one is never shown, however well it scores.
export const allowed = (p, prefs) => p.depth <= prefs.depth && !p.tags.some(t => prefs.limits.includes(t))
  && !(p.tags.includes('nobust') && prefs.bodies.includes('bust')) && !prefs.hidden.includes(p.name);

const byId = Object.fromEntries(STYLES.map(s => [s.id, s]));
const NECKS = { crew: -.5, sweet: -1, scoop: -1, square: .6, softv: .6, collar: .8, boat: .3, plunge: 1 };

// Cut details of this piece that suit, or fight, her shape.
const cuts = p => [...p.detail, p.neck];
const shapeOf = prefs => SHAPES.find(s => s.id === prefs.shape);
const hits = (p, list) => cuts(p).filter(c => list.includes(c)).length;

export function score(p, { theme, traits, prefs }) {
  let s = p.styles.includes(theme) ? p.styles.indexOf(theme) * .08 : .5 + Math.min(...p.styles.map(i => dist(byId[i], byId[theme])));
  if (!['shoe', 'bag'].includes(p.kind)) {
    const shape = shapeOf(prefs);
    s -= .1 * Math.min(3, hits(p, shape.like)) - .3 * hits(p, shape.avoid);
    s -= .12 * p.flatters.filter(b => b === prefs.height || prefs.bodies.includes(b)).length;
    if (prefs.height === 'petite' && p.detail.includes('loose')) s += .7;
  }
  s -= .12 * (NECKS[p.neck] || 0) * (position(traits).x - .5) * 2; // rounded necklines for soft faces, crisp for sharp
  return s;
}

// Why this look suits her face, and why it suits her body.
export function explain(look, { traits, prefs }) {
  const [main] = look, x = position(traits).x, n = NECKS[main.neck] || 0;
  const shape = shapeOf(prefs), good = look.find(p => p.kind !== 'shoe' && p.kind !== 'bag' && hits(p, shape.like));
  const names = { crew: 'round', sweet: 'curved', scoop: 'curved', square: 'square', softv: 'shallow V', collar: 'crisp collared', boat: 'boat', plunge: 'deep V' };
  const face = n < 0 && x < .47 ? `The ${names[main.neck]} neckline echoes your softer features.`
    : n > 0 && x > .53 ? `The ${names[main.neck]} neckline echoes your sharper lines.`
    : `The ${names[main.neck]} neckline frames your face and keeps the focus there.`;
  const body = good ? `A ${good.kind} in this cut ${shape.why}.` : prefs.height === 'petite' && !main.detail.includes('loose') ? 'The neat cut keeps your frame from getting lost.' : 'An easy cut that skims rather than clings.';
  return { face, body };
}

const PLANS = { c: ['top', 'top', 'dress'], f: ['top', 'top', 'dress'], w: ['top', 'top', 'dress'], d: ['dress', 'top', 'top'], p: ['dress', 'dress', 'top'] };

// Three complete looks for one theme and place. No garment appears twice.
export function buildLooks(ctx) {
  const pool = PIECES.filter(p => p.places.includes(ctx.place) && allowed(p, ctx.prefs))
    .map(p => ({ p, s: score(p, ctx) })).sort((a, b) => a.s - b.s).map(o => o.p);
  const used = new Set();
  const take = kind => {
    const p = pool.find(q => q.kind === kind && !used.has(q)) || (kind === 'shoe' || kind === 'bag' ? pool.find(q => q.kind === kind) : null);
    if (p) used.add(p);
    return p;
  };
  return PLANS[ctx.place].map(first => {
    const main = take(first) || take(first === 'top' ? 'dress' : 'top');
    if (!main) return null;
    const look = main.kind === 'top' ? [main, take('bottom')] : [main];
    return [...look, take('shoe'), take('bag')].filter(Boolean);
  }).filter(l => l && (l[0].kind === 'dress' || l[1]?.kind === 'bottom'));
}

// The one or two features that pull hardest towards this style.
export function reasons(traits, style) {
  const dx = style.x - .5, dy = style.y - .5;
  return TRAITS.map(t => {
    const off = traits[t.id] - .5;
    return { off, pull: off * ((WEIGHTS.x[t.id] || 0) * dx + (WEIGHTS.y[t.id] || 0) * dy), text: off < 0 ? t.lowWhy : t.highWhy };
  }).filter(r => Math.abs(r.off) > .08 && r.pull > .003).sort((a, b) => b.pull - a.pull).slice(0, 2).map(r => r.text);
}
