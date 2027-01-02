// Puts the pieces of one look together the way a stylist would: one star, few colours, shoes and bag that agree, one season, one metal.
import { clash } from './engine.js';
const PRINT = /floral|print|stripe|check|plaid|tartan|gingham|houndstooth|leopard|zebra|animal|polka|paisley|argyle|abstract|graphic|patchwork|tie[- ]?dye|patterned|multi[- ]?colou?r|motif|ajrakh|ba?ndh[ae]|ikat|embroider/i;
const WARM = /sweater|cable|wool|cashmere|velvet|tweed|turtle|fleece|corduroy|pullover|cardigan|\bcoat\b|\bboots?\b|\bknit/i, COOL = /sandal|sleeveless|\bcami|\btank\b|linen|strappy|crochet|\bslip\b|straw|raffia|chiffon|flip[- ]?flop|\bslides?\b/i;
const METALS = [['gold', /gold|champagne|antique|brass|zari/i], ['silver', /silver|pewter|gunmetal|oxidi[sz]ed/i]];
const LEATHER = { black: 'dark', grey: 'dark', navy: 'dark', brown: 'warm', beige: 'warm' }, PLAIN = ['black', 'white', 'beige', 'grey', 'brown', 'navy', ''];
const memo = new WeakMap();
// What matters about a piece when it has to live with others. seen: the colour read from its photo.
export function traits(p) {
  let t = memo.get(p.facts);
  if (!t || t.seen !== p.facts.seen) {
    const name = p.title, extra = ['shoe', 'bag'].includes(p.kind);
    memo.set(p.facts, t = { extra, kind: p.kind, seen: p.facts.seen, colour: p.facts.colour || p.facts.seen || '', print: PRINT.test(name) || !!p.facts.busy || (extra && !!p.facts.loud), blouse: p.facts.type === 'blouse', warm: WARM.test(name) || p.facts.type === 'boot', cool: COOL.test(name) || p.facts.type === 'sandal' || (p.kind !== 'bottom' && p.facts.sleeve === 'none'),
      metal: METALS.find(m => m[1].test(name))?.[0] || '', loose: p.facts.cuts?.includes('loose'), wide: p.facts.cuts?.includes('wide'), slim: p.facts.cuts?.some(c => c === 'slim' || c === 'straight' || c === 'column') });
  }
  return t;
}
// Lower is better. festive: Indian occasion wear loves pattern and shine, so those rules relax.
export function pair(a, b, festive = false) {
  const x = traits(a), y = traits(b), bold = c => !PLAIN.includes(c);
  let s = 0;
  if (x.print && y.print) s += festive ? (y.extra ? 0 : .8) : x.extra !== y.extra ? 3 : x.extra ? 2 : 4;
  if ((x.warm && y.cool) || (x.cool && y.warm)) s += y.extra && y.kind === 'bag' ? .3 : 1.6;
  if (x.metal && y.metal) s += x.metal === y.metal ? -.6 : 2.5;
  if (y.blouse) s += !y.colour ? .8 : !bold(y.colour) ? 0 : y.colour === x.colour ? -.5 : 1.6; // with a saree: its own colour, or gold, black and ivory
  else if (x.extra && y.extra) { // shoes and bag
    if (x.colour && x.colour === y.colour) s -= 1;
    else if (LEATHER[x.colour] && LEATHER[y.colour] && LEATHER[x.colour] !== LEATHER[y.colour]) s += 1.2;
    else if (bold(x.colour) && bold(y.colour)) s += 2;
  } else if (y.extra) {
    if (!y.colour) s += .7;
    else if (bold(y.colour)) s += y.colour === x.colour ? -.5 : x.print ? 1.4 : .7; // a bright bag should echo the outfit
  } else if (x.loose && y.wide) s += 1.2;
  else if (x.loose && y.slim) s -= .3;
  return s;
}
export function together(look, festive = false) {
  let s = 0;
  look.forEach((p, i) => { s += clash(traits(p).colour, look.slice(0, i).map(q => traits(q).colour)); for (const q of look.slice(0, i)) s += pair(q, p, festive); });
  return s + 2.5 * Math.max(0, new Set(look.map(p => traits(p).colour).filter(c => !PLAIN.includes(c))).size - 2);
}
// How badly one piece sits with the rest. Above 1.2 it is worth looking for another.
export const conflict = (look, j, festive = false) => !look[j] ? 0 : look.reduce((s, q, i) => i === j || !q ? s : s + Math.max(0, i < j ? pair(q, look[j], festive) : pair(look[j], q, festive)), clash(traits(look[j]).colour, look.filter((q, i) => q && i !== j).map(q => traits(q).colour)));
// The best whole look, not the best piece four times. alone(p, j): how well a piece suits her by itself.
export function chooseLook(lists, alone, festive = false) {
  let best = [{ look: [], s: 0 }];
  lists.forEach((l, j) => {
    if (!l.length) { best = best.map(b => ({ ...b, look: [...b.look, null] })); return; }
    const few = l.map(p => ({ p, s: alone(p, j) })).sort((a, b) => a.s - b.s).slice(0, 12);
    best = best.flatMap(b => few.map(({ p, s }) => ({ look: [...b.look, p], own: (b.own || 0) + s }))).map(b => ({ ...b, s: b.own + together(b.look.filter(Boolean), festive) })).sort((a, b) => a.s - b.s).slice(0, 40);
  });
  return best[0].look;
}
// One or two plain reasons the pieces belong together. Only what we can stand behind.
export function whyTogether(look, festive = false) {
  const t = look.filter(Boolean).map(traits), clothes = t.filter(x => !x.extra), shoe = t.find(x => x.kind === 'shoe'), bag = t.find(x => x.kind === 'bag'), out = [];
  const stars = clothes.filter(x => x.print);
  if (!festive && stars.length === 1 && t.every(x => x === stars[0] || !x.print)) out.push(`The pattern is on the ${stars[0].kind === 'bottom' ? 'lower half' : stars[0].kind}, so everything else stays plain.`);
  else if (!festive && t.length > 2 && !t.some(x => x.print)) out.push('All plain pieces, so the cut does the talking.');
  if (shoe && bag) {
    if (shoe.metal && shoe.metal === bag.metal) out.push(`${shoe.metal === 'gold' ? 'Gold' : 'Silver'} on both the shoes and the bag.`);
    else if (shoe.colour && shoe.colour === bag.colour) out.push('The shoes and bag match.');
    else if (bag.colour && !PLAIN.includes(bag.colour) && clothes.some(x => x.colour === bag.colour)) out.push('The bag picks up the colour of the outfit.');
  }
  if (clothes[0]?.loose && clothes[1]?.slim) out.push('A roomy top over a slim bottom keeps the balance.');
  return out.slice(0, 2).join(' ');
}
