// Reads a shop's own words about a product and decides whether it respects her rules.
// Anything we need to know but the shop does not say counts as a no.
const DEPTHS = [
  [3, /plung|deep[- ]v|low[- ]?cut|low neck|cleavage|off[- ]?(the[- ])?shoulder|bardot|strapless|cold[- ]shoulder|one[- ]shoulder|cut[- ]?outs?\b|backless|open[- ]back|see[- ]through|bralette|bustier/, 'Deep or open cut'],
  [2, /sweetheart|scoop|halter|surplice|corset/, 'Open neckline'],
  [1, /square[- ]?(neck|collar)|v[- ]?neck|v[- ]shaped|keyhole|cowl|notch(ed)?[- ](neck|collar|lapel)|lapel/, 'Modest neckline'],
  [0, /crew[- ]?neck|round[- ]?(ed )?neck|o[- ]neck|mock[- ]?neck|turtle ?neck|high[- ]?neck|roll[- ]?neck|funnel|boat[- ]?neck|bateau|jewel neck|peter pan|collar|polo|(bow|tie)([- ]tie)?[- ](detail )?neck|pussy[- ]?bow|shirt dress|button[- ](down|up) shirt/, 'High neckline'],
];
const NAMED = [['square', /square[- ]?neck/, 'Square neck'], ['softv', /v[- ]?neck|v[- ]shaped/, 'V-neck'], ['collar', /collar(?!less)|polo|lapel/, 'Collar'], ['boat', /boat[- ]?neck|bateau/, 'Boat neck'], ['sweet', /sweetheart/, 'Sweetheart neck'], ['crew', /crew|round[- ]?(ed )?neck|o[- ]neck|mock|high[- ]?neck|turtle|roll[- ]?neck/, 'High round neck']];
const NONE = /sleeveless|slip dress|\btank\b|\bcami(sole)?\b|spaghetti|strappy|(adjustable|thin|wide|shoulder|tie) straps?|strapless|halter/;
const BIG = /(balloon|bishop|puff(ed|y)?|lantern|bell|flare[d]?|blouson|boho|asymmetric(al)?|trumpet|poet|angel|kimono|statement|voluminous|batwing|dolman)[- ]?(\w+ )?sleeve/;
const SLEEVES = [['elbow', /(elbow|half|3\/4|¾|three[- ]quarter)([- ]length)?[- ]?sleeve/, 'Elbow sleeves'], ['long', /(long|full)[- ]?sleeve/, 'Long sleeves'], ['short', /(short|cap|flutter|ruffled?)[- ]?sleeve/, 'Short sleeves']];
const CROP = /\bcrop(ped)?\b|midriff|navel|belly|waist[- ]length/;
const SHORT = /\bmini\b|\bmicro\b|above[- ](the[- ])?knee|mid[- ]thigh|thigh[- ]length|short dress|skater dress|\bskort\b/;
const LONG = /\bmidi\b|\bmaxi\b|knee[- ]?length|below[- ](the[- ])?knee|(ankle|floor|full|calf|tea)[- ]length|mid[- ]calf|\bgown\b/;
const LOUD = /sequin|rhinestone|glitter|neon|feather|leopard|zebra|shimmer|sparkl|diamant|crystal|metallic|foil/;
const NOT_CLOTHES = /\b(girls?'?|kids?|toddler|infant|men'?s|boys?|doll|sewing pattern|pdf|costume|cosplay|lolita|wholesale|custom(izable|ized)?|OEM|fabric by)\b/i;
const TYPES = { dress: /dress|gown/i, top: /\b(tops?|blouse|shirt|tee|t-shirt|polo|sweater|jumper|knit|knitwear|cardigan|jacket|blazer|waistcoat|vest|tank|cami|camisole|tunic|pullover|overshirt)\b/i,
  skirt: /skirt/i, trouser: /trouser|pants?\b|jeans?\b|slacks/i, bag: /\b(bag|handbag|tote|clutch|purse|satchel)\b/i,
  maryjane: /mary[- ]?jane/i, loafer: /loafer/i, ballet: /ballet|flats?\b|ballerina/i, sneaker: /sneaker|trainer/i, heel: /heel|pump|slingback|stiletto|court/i, boot: /boot/i, sandal: /sandal/i };

export function plain(html = '') {
  return html.replace(/<!--[\s\S]*?-->|<(style|script|table)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(p|li|div|h\d)>|<br[^>]*>/gi, '. ').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|’/g, "'").replace(/&[a-z#0-9]+;/gi, ' ').replace(/[‑–—]/g, '-').replace(/\s+/g, ' ').trim();
}
// "Pair it with a cropped jacket" describes something else, so those sentences go.
const own = text => text.split(/[.!?•✨;]+/).filter(s => !/\b(pair|pairs|paired|style|styled|wear|worn|match|team|tuck|layer|layered|goes|perfect|ideal) (it |this |them |yours )?(with|under|over|into|back)\b|you may also|size chart|model (is|wears)/i.test(s)).join('. ');

export const typeOf = piece => piece.kind === 'bottom' ? (/skirt/i.test(piece.name) ? 'skirt' : 'trouser') : piece.kind === 'shoe' ? piece.detail[0] : piece.kind;

export function readListing(title, description, piece) {
  const t = plain(title), body = own(plain(description).slice(0, 4000)), s = `${t}. ${body}`.toLowerCase().replace(/collarless|collar ?bones?/g, ' ');
  const type = typeOf(piece), wearable = type === 'top' || type === 'dress';
  const rival = type === 'top' ? /dress|skirt|gown|\bset\b|romper|jumpsuit|bodysuit|bra\b|pants?\b/i : type === 'dress' ? /\bset\b|top\b.*skirt/i : /\bset\b|co-?ord|dress(?!y)|blazer|\btop\b|kurta/i;
  const f = { right: TYPES[type].test(t) && !rival.test(t.replace(/shirt dress/i, 'dress')) && !NOT_CLOTHES.test(t), loud: LOUD.test(s), type };
  if (wearable) {
    const hit = DEPTHS.find(d => d[1].test(s));
    f.depth = hit ? hit[0] : null;
    const named = NAMED.find(n => n[0] === piece.neck && n[1].test(s)) || NAMED.find(n => n[1].test(s));
    f.neck = named?.[0]; f.neckText = f.depth > 1 ? hit[2] : named?.[2] || hit?.[2];
    const sl = SLEEVES.find(x => x[1].test(t.toLowerCase())) || SLEEVES.find(x => x[1].test(s));
    f.sleeve = NONE.test(s) ? 'none' : BIG.test(s) ? 'balloon' : sl ? sl[0] : null;
    f.sleeveText = f.sleeve === 'none' ? 'Sleeveless' : f.sleeve === 'balloon' ? 'Full sleeves' : sl?.[2];
    f.crop = CROP.test(s);
  }
  if (type === 'dress' || type === 'skirt') {
    const inTitle = SHORT.test(t.toLowerCase()) ? 'short' : LONG.test(t.toLowerCase()) ? 'long' : null;
    f.length = inTitle || (SHORT.test(s) ? 'short' : LONG.test(s) ? 'long' : null);
  }
  return f;
}

// '' when she can be shown it, otherwise the reason it is hidden.
export function verdict(f, prefs) {
  const no = l => prefs.limits.includes(l);
  if (!f.right) return 'not the right kind of piece';
  if ('depth' in f) {
    if (f.depth === null && prefs.depth < 3) return 'neckline not stated';
    if (f.depth > prefs.depth) return 'neckline too open';
    if (f.sleeve === null && (no('sleeveless') || no('balloon'))) return 'sleeves not stated';
    if (f.sleeve === 'none' && no('sleeveless')) return 'sleeveless';
    if (f.sleeve === 'balloon' && no('balloon')) return 'full sleeves';
    if (f.crop && no('crop')) return 'cropped';
  }
  if ('length' in f && no('short')) {
    if (f.length === null) return 'length not stated';
    if (f.length === 'short') return 'too short';
  }
  return f.loud && no('loud') ? 'too gaudy' : '';
}
// Letter sizes a product comes in, such as ['M', 'XL']. Empty when the shop uses numbers or says nothing.
export const letters = sizes => [...new Set(sizes.flatMap(s => s.toUpperCase().match(/\b(XXS|XS|S|M|L|X{1,4}L|[2-6]XL?)\b/g) || []))];
const RANGE = { small: /^(XXS|XS|S|M)$/, mid: /^(L|XL)$/, plus: /^(XX+L|[2-6]XL?)$/ };
export const fits = (sizes, size) => { const l = letters(sizes); return !l.length || l.some(x => RANGE[size].test(x)); };
export const closeness = (f, piece) => (f.neck === piece.neck ? 0 : 1) + (f.sleeve === piece.sleeve ? 0 : 1);
export const facts = f => [f.neckText, f.sleeveText, f.length === 'long' ? 'Knee length or longer' : f.length === 'short' ? 'Above the knee' : ''].filter(Boolean);
