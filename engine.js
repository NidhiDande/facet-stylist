import { isDesi, fitsDesi, desiNow } from './desi.js';
import { TRAITS, WEIGHTS, STYLES, SHAPES, LIMITS } from './data.js';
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

// Her limits are absolute: a piece that breaks one is never shown, however well it scores.
export const allowed = (p, prefs) => p.depth <= prefs.depth && !p.tags.some(t => prefs.limits.includes(t))
  && !(p.tags.includes('nobust') && prefs.bodies.includes('bust')) && !prefs.hidden.includes(p.name);

const byId = Object.fromEntries(STYLES.map(s => [s.id, s]));
const NECKS = { crew: -.5, sweet: -1, scoop: -1, square: .6, softv: .6, collar: .8, boat: .3, plunge: 1 };

// Cut details of this piece that suit, or fight, her shape.
const cuts = p => [...p.detail, p.neck];
const shapeOf = prefs => SHAPES.find(s => s.id === prefs.shape) || { like: [], avoid: [], why: '' }; // nothing chosen yet
const hits = (p, list) => cuts(p).filter(c => list.includes(c)).length;

// A small shuffle, different on every visit, so the same few ideas do not always win.
const shake = (name, round) => { let h = round * 7919; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; };

export function score(p, { theme, desi = '', traits, prefs, round = 0, source, across = position(traits).x }) {
  let s = p.signature === theme ? -.7 : p.styles.includes(theme) ? p.styles.indexOf(theme) * .08 : .5 + Math.min(...p.styles.map(i => dist(byId[i], byId[theme])));
  // Indian pieces follow her Indian style first. Her western style only breaks ties.
  if (isDesi(p)) s = (fitsDesi(p, desi || desiNow({ theme })) ? -.7 : .6) + (p.styles.includes(theme) ? 0 : .2);
  if (!['shoe', 'bag'].includes(p.kind)) {
    const shape = shapeOf(prefs);
    s -= .2 * Math.min(3, hits(p, shape.like)) - .7 * hits(p, shape.avoid);
    s -= .12 * p.flatters.filter(b => b === prefs.height || prefs.bodies.includes(b)).length;
    if (prefs.height === 'petite' && p.detail.includes('loose')) s += .7;
  }
  s -= neckFit(p.neck, { traits, source }, across, .35, .12);
  return s + (round ? .3 * shake(p.name, round) : 0);
}

// Which necklines suit which face shape: the same advice her face analysis gives her.
const NECK_FITS = {
  round: { softv: 1, plunge: 1, square: .8, collar: .6, sweet: .2, scoop: .2, boat: -.4, crew: -.6 },
  long: { boat: 1, square: .8, crew: .8, collar: .5, sweet: .2, scoop: 0, softv: -.5, plunge: -1 },
  square: { sweet: 1, scoop: 1, softv: .9, plunge: .6, collar: 0, crew: 0, boat: -.3, square: -.8 },
  heart: { softv: 1, scoop: 1, sweet: .8, plunge: .6, square: .2, collar: 0, crew: -.2, boat: -.2 },
};
const NECK_WHY = { round: 'adds length to your round face', long: 'adds width and balances your long face', square: 'softens your square jaw', heart: 'echoes the line of your chin' };
const NECK_NAMES = { crew: 'round', sweet: 'sweetheart', scoop: 'scoop', square: 'square', softv: 'V', collar: 'collared', boat: 'boat', plunge: 'deep V' };
// Nothing is claimed about a face we have not seen.
const faceOf = ({ traits, source }) => source === 'example' ? '' : faceShape(traits);
// Known shape: follow its table. Balanced or unknown: rounded necks for soft features, crisp for sharp.
const neckFit = (neck, ctx, across, strong, mild) => { const t = NECK_FITS[faceOf(ctx)]; return t ? strong * (t[neck] || 0) : mild * (NECKS[neck] || 0) * (across - .5) * 2; };
// A sentence only when this neckline really is one of the best for her face.
export function faceMatch(neck, ctx) {
  const shape = faceOf(ctx), n = NECK_NAMES[neck];
  if (!shape || !n) return '';
  return shape === 'oval' ? `The ${n} neckline works well with your balanced, oval face.` : NECK_FITS[shape][neck] >= .6 ? `The ${n} neckline ${NECK_WHY[shape]}.` : '';
}
const faceLine = (neck, ctx) => faceMatch(neck, ctx) || (NECK_NAMES[neck] ? `The ${NECK_NAMES[neck]} neckline keeps the focus on your face.` : '');

// What each cut really does for each shape.
const CUT_WHY = {
  hourglass: { wrap: 'The wrap front follows your waist.', belt: 'The tied waist shows off your waist.', seams: 'The shaped seams follow your curves.', ruche: 'The ruching stretches with your curves.' },
  pear: { lapel: 'The lapels bring detail to your shoulders.', midi: 'The midi length skims over your hips.', wide: 'The wide leg balances your hips.', flare: 'The flare moves easily over your hips.' },
  apple: { ruche: 'The ruching falls softly through your middle.', drape: 'The draping falls softly through your middle.', lapel: 'The open lapels draw a long line.', straight: 'The straight cut falls smoothly through your middle.' },
  rectangle: { belt: 'The tied waist adds shape.', pleat: 'The pleats add movement and shape.', tier: 'The tiers add volume.', ruche: 'The ruching adds shape.', tweed: 'The texture adds shape.' },
  inverted: { wide: 'The wide leg balances your shoulders.', flare: 'The flare balances your shoulders.', pleat: 'The pleats add movement below.', tier: 'The tiers add volume below.', midi: 'The longer skirt balances your shoulders.' },
};
export function bodyMatch(f, { prefs }) {
  const shape = shapeOf(prefs), c = f.cuts || [];
  if (c.some(x => shape.avoid.includes(x))) return ''; // mixed signals, so no claim
  const good = c.find(x => shape.like.includes(x) && CUT_WHY[shape.id]?.[x]);
  return good ? CUT_WHY[shape.id][good] : '';
}

// Why an outfit idea suits her, before the real products arrive.
export function explain(look, { traits, prefs, source }) {
  const [main] = look, ctx = { traits, source };
  if (main.detail.includes('saree')) return { face: 'You choose the blouse, so pick the neckline you love.', body: 'The drape falls in one long line and shapes the waist.' };
  const body = look.filter(p => !['shoe', 'bag'].includes(p.kind)).map(p => bodyMatch({ cuts: p.detail }, { prefs })).find(Boolean);
  return { face: faceLine(main.neck, ctx), body: body || 'An easy, comfortable cut that works on every body.' };
}

// How well one real product suits her. Lower is better.
export function productFit(f, { traits, prefs, source }) {
  const shape = shapeOf(prefs), c = f.cuts || [];
  return -.35 * Math.min(2, c.filter(x => shape.like.includes(x)).length) + .5 * c.filter(x => shape.avoid.includes(x)).length
    + (prefs.height === 'petite' && c.includes('loose') ? .7 : 0) - (prefs.height === 'tall' && c.includes('midi') ? .2 : 0)
    - (prefs.bodies.some(b => (b === 'bust' ? ['wrap', 'seams', 'ruche'] : ['wrap', 'ruche', 'drape']).some(x => c.includes(x))) ? .25 : 0)
    - neckFit(f.neck, { traits, source }, position(traits).x, .7, .5);
}
// Explains the product on screen, from what its shop says about it.
// Only what the shop's own words confirm. An empty answer means we say nothing.
export function explainProduct(f, idea, look, ctx) {
  return idea.detail.includes('saree') ? { face: '', body: '' } : { face: faceLine(f.neck, ctx), body: bodyMatch(f, ctx) };
}
// Does the listing itself speak this style's language?
export const confirms = (said, id) => !!said && said[id] >= 1.4 && said[id] >= Math.max(...Object.values(said)) - 1;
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

export const BARE = ['sleeveless', 'crop', 'short', 'open'];

// Complete looks for one theme and place. No garment appears twice.
export function buildLooks(ctx, count = 3) {
  const party = ctx.place === 'p', used = new Set();
  // Bold means showing some skin. Full sleeves and sparkle are add-ons, not bold.
  const added = addOns(ctx.prefs), bare = added.filter(t => BARE.includes(t)), extras = ctx.prefs.bold && bare.length ? bare : added;
  const scored = { ...ctx, across: position(ctx.traits).x };
  const ranked = list => list.filter(p => allowed(p, ctx.prefs)).map(p => ({ p, s: score(p, scored) })).sort((a, b) => a.s - b.s).map(o => o.p);
  const main = PIECES.filter(p => p.places.includes(ctx.place)), desi = p => isDesi(p) && p.mood !== 'festive';
  const western = party ? FRESH.filter(p => p.mood === 'party') : [...main, ...FRESH.filter(p => (p.mood === 'coord' && !desi(p)) || (p.mood === 'basics' && !(ctx.place === 'w' && (p.depth > 1 || p.tags.some(t => t !== 'sleeveless')))))];
  const indian = FRESH.filter(party ? p => p.mood === 'festive' : desi);
  const wear = ctx.wear || (party ? 'both' : 'western');
  const shelves = (wear === 'indian' ? [indian] : wear === 'western' ? [western] : party ? [indian, western] : [western, indian, western]).map(ranked);
  const belongs = q => isDesi(q) ? fitsDesi(q, desiNow(ctx)) : q.styles.includes(ctx.theme);
  let desiTops = 0, turnNo = 0;
  const take = (pool, kind, tag) => {
    let free = pool.filter(q => q.kind === kind && !used.has(q));
    // Every idea in her style has had its turn: go round again with other products, never on to another style.
    if (turnNo > 2 && !free.some(belongs) && pool.some(q => q.kind === kind && belongs(q))) { for (const q of pool) if (q.kind === kind && belongs(q)) used.delete(q); free = pool.filter(q => q.kind === kind && !used.has(q)); }
    if (free.some(belongs)) free = free.filter(q => belongs(q) || (tag && has(q, tag)));
    free = [...free].sort((a, b) => belongs(b) - belongs(a));
    const p = (tag && (free.find(q => has(q, tag) && belongs(q)) || free.find(q => has(q, tag)))) || free.find(q => !q.tags.length && q.depth < 2) || free.find(q => !q.tags.length) || free[0] || (kind === 'shoe' || kind === 'bag' ? pool.find(q => q.kind === kind) : null);
    if (p) used.add(p);
    return p;
  };
  // A saree needs a blouse: covered, sleeveless or deep, as she likes it.
  const blouse = (main, pool, tag) => {
    if (!main.detail.includes('saree')) return null;
    const free = pool.filter(q => q.detail.includes('blouse') && !used.has(q)), open = q => BARE.some(t => has(q, t));
    const b = free.find(q => tag ? open(q) : !open(q)) || (ctx.prefs.bold ? null : free[0]);
    if (b) used.add(b);
    return b;
  };
  const make = n => {
    turnNo = n;
    // A mix alternates a bolder look with a covered one. Bold shows something in every look.
    const turn = (ctx.prefs.bold ? n : n >> 1) + (ctx.round || 0);
    let tag = extras.length && (ctx.prefs.bold || (n + (ctx.round || 0)) % 2 === 0) ? extras[turn % extras.length] : '';
    const everyday = !party && (wear === 'indian' || (wear === 'both' && n % 3 === 1));
    const plan = party ? 'dress' : everyday ? ['top', 'dress'][desiTops++ % 2] : PLANS[ctx.place][n % 3];
    let pool = shelves[n % shelves.length];
    if (tag && !party) tag = extras.map((_, k) => extras[(turn + k) % extras.length]).find(t => pool.some(q => q.kind === plan && !used.has(q) && has(q, t) && belongs(q))) || tag;
    const offers = s => s.some(q => q.kind === plan && !used.has(q) && has(q, tag));
    if (party && tag && shelves[1] && !offers(pool) && offers(shelves[(n + 1) % 2])) pool = shelves[(n + 1) % 2];
    if (ctx.prefs.bold && bare.length) { // no covered piece ever leads a bold look
      const show = q => !used.has(q) && (q.detail.includes('saree') || BARE.some(t => has(q, t))), at = [plan, plan === 'top' ? 'dress' : 'top'].map(k => pool.filter(q => q.kind === k && show(q)));
      const pick = at[0].find(q => belongs(q) && has(q, tag)) || at[0].find(belongs) || (!party && at[1].find(belongs)) || at[0][0] || at[1][0];
      if (!pick) return null;
      used.add(pick);
      const look = pick.kind === 'top' ? [pick, take(pool, 'bottom', tag)] : [pick, blouse(pick, pool, tag)];
      return [...look, take(pool, 'shoe'), take(pool, 'bag')].filter(Boolean);
    }
    let main = take(pool, plan, tag);
    if (!main && shelves[1]) { pool = shelves.find(x => x !== pool); main = take(pool, plan, tag); }
    if (!main && !party) main = take(pool, plan === 'top' ? 'dress' : 'top', tag);
    if (main && !party && !tag && !belongs(main)) { // her style in another shape beats another style
      const other = pool.find(q => q.kind === (plan === 'top' ? 'dress' : 'top') && !used.has(q) && !q.tags.length && belongs(q));
      if (other) { used.delete(main); used.add(main = other); }
    }
    if (!main) return null;
    const look = main.kind === 'top' ? [main, take(pool, 'bottom', tag)] : [main, blouse(main, pool, tag)];
    return [...look, take(pool, 'shoe'), take(pool, 'bag')].filter(Boolean);
  };
  const full = l => l && (l[0].kind === 'dress' || l[1]?.kind === 'bottom');
  // When the ideas run out, start the list again: the shops fill them with other products.
  return Array.from({ length: count }, (_, n) => { let l = make(n); if (!full(l) && n > 2 && used.size) { used.clear(); l = make(n); } return l; }).filter(full);
}

// A plain name for the outline of the face, from the same settings as the sliders.
export const FACE_SHAPES = {
  long: ['Long', 'Boat, square and high necklines, and shorter necklaces, all look great.'],
  square: ['Square', 'V, scoop and sweetheart necklines soften the line, and crisp collars play it up.'],
  heart: ['Heart', 'V, sweetheart and scoop necklines echo the line of your chin.'],
  round: ['Round', 'V, square and open collars add length. Curved necklines play up the softness.'],
  oval: ['Oval', 'Balanced all over, so go by mood: any neckline works.'],
};
export const faceShape = t => t.length > .68 ? 'long' : t.jaw > .62 ? 'square' : t.chin > .62 ? 'heart' : t.length < .42 ? 'round' : 'oval';
// Several photos of one person, averaged. Smiles and angles then matter less.
export const blend = list => Object.fromEntries(Object.keys(list[0]).map(k => [k, list.reduce((s, t) => s + t[k], 0) / list.length]));
// A new photo only changes her style when another one is clearly closer.
export function steadyStyle(traits, current) {
  const ranked = rankStyles(traits), now = ranked.find(r => r.style.id === current);
  return now && now.d - ranked[0].d < .08 ? now.style : ranked[0].style;
}

// The one or two features that pull hardest towards this style.
export function reasons(traits, style) {
  const dx = style.x - .5, dy = style.y - .5;
  return TRAITS.map(t => {
    const off = traits[t.id] - .5;
    return { off, pull: off * ((WEIGHTS.x[t.id] || 0) * dx + (WEIGHTS.y[t.id] || 0) * dy), text: off < 0 ? t.lowWhy : t.highWhy };
  }).filter(r => Math.abs(r.off) > .08 && r.pull > .003).sort((a, b) => b.pull - a.pull).slice(0, 2).map(r => r.text);
}

// Picks one product per piece. With a budget, it always keeps enough back for the cheapest shoes and bag still to come.
export function chooseOutfit(lists, cost, priceOf, budget) {
  const least = lists.map(l => l.length ? Math.min(...l.map(priceOf)) : 0), out = [];
  let left = budget || Infinity;
  lists.forEach((l, j) => {
    const room = left - least.slice(j + 1).reduce((a, b) => a + b, 0), can = l.filter(p => priceOf(p) <= room);
    const from = can.length ? can : l.filter(p => priceOf(p) === least[j]), costs = new Map(from.map(p => [p, cost(p, out)]));
    const p = from.reduce((a, b) => !a || costs.get(b) < costs.get(a) ? b : a, null);
    if (p) left -= priceOf(p);
    out.push(p);
  });
  return { pieces: out, total: out.reduce((s, p) => s + (p ? priceOf(p) : 0), 0) };
}

// Other ideas that can take the place of one the shops do not have today: same kind, same style, her rules.
export function spares(ctx, idea) {
  const fits = p => isDesi(p) ? fitsDesi(p, desiNow(ctx)) : p.styles.includes(ctx.theme), kin = p => ['blouse', 'saree', 'kurti'].every(d => p.detail.includes(d) === idea.detail.includes(d));
  const open = p => p.depth > 1 || p.tags.some(t => BARE.includes(t)), bold = ctx.prefs.bold && open(idea);
  return [...PIECES.filter(p => p.places.includes(ctx.place)), ...FRESH]
    .filter(p => p !== idea && p.kind === idea.kind && isDesi(p) === isDesi(idea) && (ctx.place === 'p') === ['party', 'festive'].includes(p.mood) && kin(p) && fits(p) && allowed(p, ctx.prefs) && (!bold || open(p)))
    .map(p => ({ p, s: score(p, ctx) })).sort((a, b) => a.s - b.s).map(o => o.p);
}
