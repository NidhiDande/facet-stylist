import { TRAITS, WEIGHTS, STYLES, ICONS, SHAPES, LIMITS } from './data.js';
import { PIECES, FRESH } from './pieces.js';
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
  if (main.detail.includes('saree')) return { face: `You choose the blouse. A ${x < .5 ? 'round or curved' : 'square or V'} neckline suits your features.`, body: 'The drape falls in one long line and shapes the waist.' };
  const face = n < 0 && x < .47 ? `The ${names[main.neck]} neckline echoes your softer features.`
    : n > 0 && x > .53 ? `The ${names[main.neck]} neckline echoes your sharper lines.`
    : `The ${names[main.neck]} neckline frames your face and keeps the focus there.`;
  const body = good ? `A ${good.kind} in this cut ${shape.why}.` : prefs.height === 'petite' && !main.detail.includes('loose') ? 'The neat cut keeps your frame from getting lost.' : 'An easy cut that skims rather than clings.';
  return { face, body };
}

const CUT_NAMES = { wrap: 'wrap front', belt: 'tied waist', seams: 'shaped seams', ruche: 'ruching', wide: 'wide leg', flare: 'flare', pleat: 'pleats', tier: 'tiers', lapel: 'lapels', drape: 'draping', straight: 'straight line', midi: 'midi length', tweed: 'texture' };

// How well one real product suits her. Lower is better.
export function productFit(f, { traits, prefs }) {
  const shape = shapeOf(prefs), c = f.cuts || [];
  return -.35 * Math.min(2, c.filter(x => shape.like.includes(x)).length) + .5 * c.filter(x => shape.avoid.includes(x)).length
    + (prefs.height === 'petite' && c.includes('loose') ? .7 : 0) - (prefs.height === 'tall' && c.includes('midi') ? .2 : 0)
    - (prefs.bodies.some(b => (b === 'bust' ? ['wrap', 'seams', 'ruche'] : ['wrap', 'ruche', 'drape']).some(x => c.includes(x))) ? .25 : 0)
    - .5 * (NECKS[f.neck] || 0) * (position(traits).x - .5) * 2;
}
// Explains the product on screen, from what its shop says about it.
export function explainProduct(f, idea, look, ctx) {
  const said = explain([{ ...idea, neck: f.neck || idea.neck }, ...look.slice(1)], ctx), shape = shapeOf(ctx.prefs);
  if (idea.detail.includes('saree')) return said;
  if (!f.neck) said.face = 'A simple neckline that lets your features lead.';
  const good = (f.cuts || []).find(c => shape.like.includes(c) && CUT_NAMES[c]);
  said.body = good ? `Chosen for its ${CUT_NAMES[good]}: a cut that ${shape.why}.` : ctx.prefs.height === 'petite' && !(f.cuts || []).includes('loose') ? 'The neat cut keeps your frame from getting lost.' : 'An easy cut that skims rather than clings.';
  return said;
}
// Colours that sit together: neutrals go with everything, a bold colour takes one partner.
const NEUTRAL = ['black', 'white', 'beige', 'grey', 'brown', 'navy', ''];
const FRIENDS = [['pink', 'burgundy'], ['red', 'burgundy'], ['blue', 'teal'], ['purple', 'pink'], ['green', 'teal'], ['orange', 'yellow'], ['blue', 'purple'], ['burgundy', 'purple'], ['yellow', 'green']];
export function clash(colour, others) {
  const bold = others.filter(c => !NEUTRAL.includes(c));
  if (NEUTRAL.includes(colour) || !bold.length) return 0;
  return bold.every(c => c === colour || FRIENDS.some(f => f.includes(c) && f.includes(colour))) ? .2 : 2.5;
}

const PLANS = { c: ['top', 'top', 'dress'], f: ['top', 'dress', 'top'], w: ['top', 'top', 'dress'], d: ['dress', 'top', 'top'] };

// What she has added on beyond the covered basics. Every other look shows one of these.
export const addOns = prefs => [...LIMITS.map(l => l[0]).filter(t => !prefs.limits.includes(t)), ...(prefs.depth > 1 ? ['open'] : [])];
const has = (p, tag) => tag === 'open' ? p.depth > 1 : p.tags.includes(tag);

// Complete looks for one theme and place. No garment appears twice.
export function buildLooks(ctx, count = 3) {
  const party = ctx.place === 'p', used = new Set(), extras = addOns(ctx.prefs);
  const ranked = list => list.filter(p => allowed(p, ctx.prefs)).map(p => ({ p, s: score(p, ctx) })).sort((a, b) => a.s - b.s).map(o => o.p);
  const shelves = party ? ({ indian: ['festive'], western: ['party'] }[ctx.wear] || ['festive', 'party']).map(m => ranked(FRESH.filter(p => p.mood === m)))
    : [ranked(PIECES.filter(p => p.places.includes(ctx.place)))];
  const take = (pool, kind, tag) => {
    const free = pool.filter(q => q.kind === kind && !used.has(q));
    const p = (tag && free.find(q => has(q, tag))) || free.find(q => !q.tags.length) || free[0] || (kind === 'shoe' || kind === 'bag' ? pool.find(q => q.kind === kind) : null);
    if (p) used.add(p);
    return p;
  };
  return Array.from({ length: count }, (_, n) => {
    const tag = extras.length && n % 2 === 0 ? extras[(n / 2) % extras.length] : '', plan = party ? 'dress' : PLANS[ctx.place][n % 3];
    let pool = shelves[n % shelves.length];
    const offers = s => s.some(q => q.kind === plan && !used.has(q) && has(q, tag));
    if (tag && shelves[1] && !offers(pool) && offers(shelves[(n + 1) % 2])) pool = shelves[(n + 1) % 2];
    let main = take(pool, plan, tag);
    if (!main && shelves[1]) { pool = shelves.find(x => x !== pool); main = take(pool, plan, tag); }
    if (!main && !party) main = take(pool, plan === 'top' ? 'dress' : 'top', tag);
    if (!main) return null;
    const look = main.kind === 'top' ? [main, take(pool, 'bottom', tag)] : [main];
    return [...look, take(pool, 'shoe'), take(pool, 'bag')].filter(Boolean);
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
