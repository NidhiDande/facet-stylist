// Reads a shop's own words about a product and decides whether it respects her rules.
// Anything we need to know but the shop does not say counts as a no.
const DEPTHS = [
  [3, /plung|deep[- ]v|low[- ]?cut|low neck|cleavage|off[- ]?(the[- ])?shoulder|bardot|strapless|cold[- ]shoulder|one[- ]shoulder|cut[- ]?outs?\b|backless|open[- ]back|see[- ]through|bralette|bustier/, 'Deep or open cut'],
  [2, /sweetheart|scoop|halter|surplice|corset|u[- ]?neck/, 'Open neckline'],
  [1, /square[- ]?(neck|collar)|v[- ]?neck|v[- ]shaped|keyhole|cowl|(split|slit|placket)[- ]?neck|henley|notch(ed)?[- ](neck|collar|lapel)|lapel/, 'Modest neckline'],
  [0, /crew[- ]?neck|round[- ]?(ed )?neck|o[- ]neck|mock[- ]?neck|turtle ?neck|high[- ]?neck|roll[- ]?neck|funnel|boat[- ]?neck|bateau|jewel neck|peter pan|collar|polo|(bow|tie)([- ]tie)?[- ](detail )?neck|pussy[- ]?bow|shirt dress|button[- ](down|up) shirt/, 'High neckline'],
];
const NAMED = [['square', /square[- ]?(neck|collar)/, 'Square neck'], ['softv', /v[- ]?neck|v[- ]shaped/, 'V-neck'], ['collar', /(?<!square[- ]?)collar(?!less)|polo|lapel/, 'Collar'], ['boat', /boat[- ]?neck|bateau/, 'Boat neck'], ['sweet', /sweetheart/, 'Sweetheart neck'], ['crew', /crew|round[- ]?(ed )?neck|o[- ]neck|mock|high[- ]?neck|turtle|roll[- ]?neck/, 'High round neck']];
const NONE = /sleeveless|slip dress|\btank\b|\bcami(sole)?\b|spaghetti|strappy|(adjustable|thin|wide|shoulder|tie) straps?|strapless|halter/;
const BIG = /(balloon|bishop|puff(ed|y)?|lantern|bell|flare[d]?|blouson|boho|asymmetric(al)?|trumpet|poet|angel|kimono|statement|voluminous|batwing|dolman)[- ]?(\w+ )?sleeve/;
const SLEEVES = [['elbow', /(elbow|half|3\/4(?:th)?|¾|three[- ]quarter)([- ]length)?[- ]?sleeve/, 'Elbow sleeves'], ['long', /(long|full)[- ]?sleeve/, 'Long sleeves'], ['short', /(short|cap|flutter|ruffled?)[- ]?sleeve/, 'Short sleeves']];
const CROP = /\bcrop(ped)?\b|midriff|navel|belly|waist[- ]length/;
const SHORT = /\bmini\b|\bmicro\b|above[- ](the[- ])?knee|mid[- ]thigh|thigh[- ]length|short dress|skater dress|\bskort\b/;
const LONG = /\bmidi\b|\bmaxi\b|knee[- ]?length|below[- ](the[- ])?knee|(ankle|floor|full|calf|tea)[- ]length|mid[- ]calf|\bgown\b/;
const LOUD = /sequin|rhinestone|glitter|neon|feather|leopard|zebra|shimmer|sparkl|diamant|crystal|metallic|foil/;
const NOT_CLOTHES = /\b(girls?'?|kids?|toddler|infant|men'?s|boys?|doll|sewing pattern|pdf|costume|cosplay|lolita|wholesale|custom(izable|ized)?|OEM|fabric by)\b/i;
const TYPES = { dress: /dress|gown/i, top: /\b(tops?|blouse|shirt|tee|t-shirt|polo|sweater|jumper|knit|knitwear|cardigan|jacket|blazer|waistcoat|vest|tank|cami|camisole|tunic|pullover|overshirt)\b/i,
  skirt: /skirt/i, trouser: /trouser|pants?\b|jeans?\b|slacks/i, bag: /\b(bag|handbag|tote|clutch|purse|satchel|potli|minaudiere)\b/i,
  blouse: /blouse|choli\b/i, kurti: /kurti|kurta|tunic/i, coord: /co-?ord|\bset\b|two[- ]piece|2[- ]piece/i, ethnic: /anarkali|sharara|gharara|kurta|kurti|suit|lehenga|angrakha|co-?ord|gown|\bset\b/i, saree: /saree|\bsari\b/i, jutti: /jutti|juti\b|mojari|kolhapuri/i, maryjane: /mary[- ]?jane/i, loafer: /loafer/i, ballet: /ballet|flats?\b|ballerina/i, sneaker: /sneaker|trainer/i, heel: /heel|pump|slingback|stiletto|court/i, boot: /boot/i, sandal: /sandal/i };

export function plain(html = '') {
  return html.replace(/<!--[\s\S]*?-->|<(style|script|table)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(p|li|div|h\d)>|<br[^>]*>/gi, '. ').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|’/g, "'").replace(/&[a-z#0-9]+;/gi, ' ').replace(/[‑–—]/g, '-').replace(/\s+/g, ' ').trim();
}
// "Pair it with a cropped jacket" describes something else, so those sentences go.
const own = text => text.split(/[.!?•✨;]+/).filter(s => !/\b(pair|pairs|paired|style|styled|wear|worn|match|team|tuck|layer|layered|goes|perfect|ideal) (it |this |them |yours )?(with|under|over|into|back)\b|you may also|size chart|model (is|wears)/i.test(s)).join('. ');

// "Neck Type: Round" becomes "round neck", so the patterns above can read a spec list.
const specs = text => [...text.matchAll(/\b(sleeves?|neck(?:line)?)(?: (?:length|type|style|design|pattern))?\s*[:-]\s*([\w\/]+(?:[ -][\w\/]+)?)/gi)].map(m => `${m[2]} ${/^s/i.test(m[1]) ? 'sleeve' : 'neck'}`).join('. ');

// The cut of the garment, in the same words the body shapes use in data.js.
const CUTS = [['wrap', /\bwrap(?!p)|crossover|surplice|angrakha/], ['belt', /\bbelt(ed)?\b|tie[- ]?(up|waist)(?![- ]?(neck|strap|back|shoulder|sleeve))|waist tie|drawstring waist|cinch/], ['seams', /fit(ted)?[- ](and|&|n)[- ]flare|princess|darts?\b|tailored|peplum|corset|anarkali|nipped/], ['ruche', /ruch|smock|shirred/],
  ['loose', /oversized?|relaxed|boxy|loose|baggy|kaftan|cocoon|flowy/], ['wide', /wide[- ]leg|palazzo|sharara|gharara|culotte/], ['flare', /(?<!fit and |fit & )flared?\b(?![- ]?(\w+[- ])?(sleeve|cuff))|bootcut|bell[- ]bottom|a-line|skater/], ['slim', /skinny|\bslim\b|cigarette/], ['column', /bodycon|sheath|pencil|column|straight dress/],
  ['pleat', /pleat/], ['tier', /tier/], ['lapel', /lapel|blazer/], ['drape', /drap|cowl/], ['straight', /straight/], ['midi', /\bmidi\b/], ['tweed', /tweed/], ['bow', /\bbow\b/]];
const COLOURS = [['black', /black|charcoal/], ['white', /white|ivory|cream|ecru|pearl/], ['beige', /beige|tan\b|camel|nude|taupe|khaki|sand|oatmeal|champagne|gold/], ['grey', /gr[ea]y|silver/], ['brown', /brown|choco(late)?\b|coffee|mocha|espresso/], ['navy', /navy|indigo/],
  ['burgundy', /burgundy|maroon|wine|plum|oxblood|cherry/], ['red', /\bred\b|scarlet/], ['pink', /pink|blush|rose\b|fuchsia|magenta|rani\b/], ['orange', /orange|\brust|terracotta|coral|peach|apricot|tangerine/], ['yellow', /yellow|mustard|haldi|lemon/], ['green', /green|olive|sage|mint|emerald/], ['teal', /teal|turquoise|aqua/], ['blue', /blue|denim|jeans/], ['purple', /purple|lavender|lilac|mauve|violet/]];
// The colour named first is the main one: "Teal clutch with rose flower" is teal.
export const colourOf = title => { const t = title.toLowerCase(); return COLOURS.map(c => [c[0], t.search(c[1])]).filter(c => c[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0] || ''; };

// The title first, then the shop's colour choice if there is only one, then a "Colour: rust" line.
export const shopColour = (title, options, text) => { const o = options.filter(x => /colou?r/i.test(x.name)).flatMap(x => x.values.map(v => v.label)); return colourOf(title) || (o.length === 1 ? colourOf(o[0]) : '') || colourOf(text.match(/\bcolou?r\s*[:-]\s*([\w -]{3,24})/i)?.[1] || ''); };

export const typeOf = piece => piece.kind === 'bottom' ? (/skirt/i.test(piece.name) ? 'skirt' : 'trouser') : piece.kind === 'shoe' ? piece.detail[0] : ['blouse', 'ethnic', 'saree', 'kurti', 'coord'].find(d => piece.detail.includes(d)) || piece.kind;

export function readListing(title, description, piece) {
  const t = plain(title), body = own(plain(description).slice(0, 4000)), s = `${t}. ${body}. ${specs(plain(description))}`.toLowerCase().replace(/collarless|collar ?bones?/g, ' ');
  const type = typeOf(piece), wearable = ['top', 'dress', 'ethnic', 'kurti', 'coord', 'blouse'].includes(type), occasion = ['party', 'festive'].includes(piece.mood);
  const rival = type === 'blouse' ? /with (\w+ )*blouse|lehenga|un-?stitched|fabric|material|pattern|made to order|\bset\b|saree with/i : type === 'kurti' ? /\bset\b|co-?ord|with (\w+ )?(salwar|pyjama|trouser|jeans|pants?|palazzo|dupatta|sharara|skirt)|\b(long|maxi|ankle|calf|anarkali|suit|dupatta|knee[- ]?length|men)\b/i
    : type === 'coord' ? (piece.detail.includes('indian') ? /saree|lehenga|dupatta|lounge|night|pyjama|pajama|unstitched|swim/i : /saree|lehenga|dupatta|kurt[ai]|lounge|night|pyjama|pajama|swim|gym|sports?\b|track ?suit|innerwear|bra\b|earring|necklace/i) : type === 'top' ? /dress|skirt|gown|\bset\b|romper|jumpsuit|bodysuit|bra\b|pants?\b/i : type === 'ethnic' ? /un-?stitched|semi[- ]?stitched|dress material|fabric only|saree/i : type === 'saree' ? /petticoat|shapewear|blouse only|lehenga|gown/i : type === 'dress' ? /\bset\b|top\b.*skirt/i : /\bset\b|co-?ord|dress(?!y)|blazer|\btop\b|kurta/i;
  const f = { right: TYPES[type].test(t) && !rival.test(t.replace(/shirt dress/i, 'dress')) && !NOT_CLOTHES.test(t), loud: LOUD.test(occasion ? t.toLowerCase() : s), type };
  // Weddings are not the place for a ribbed jersey dress, however it is described.
  if (occasion && /\b(rib|ribbed|jersey|t-?shirt|denim|casual|lounge|night|swim|sports|everyday|office|knit(ted)?|beach)\b/i.test(t)) f.right = false;
  if (piece.mood === 'festive' && /cotton|printed|rayon/i.test(t) && !/silk|zari|embroider|embellish|sequin|foil|brocade|velvet/i.test(t)) f.right = false;
  if (type === 'ethnic' && /semi[- ]?stitched|un-?stitched (suit|kurta|dress|lehenga)/i.test(s)) f.right = false;
  if (!['shoe', 'bag'].includes(piece.kind)) f.cuts = CUTS.filter(c => c[1].test(s)).map(c => c[0]);
  if (wearable) {
    const hit = DEPTHS.find(d => d[1].test(s));
    f.depth = hit ? hit[0] : null;
    // The title decides. If the text names two different necklines, we do not know which is right.
    const inTitle = NAMED.filter(n => n[1].test(t.toLowerCase())), all = inTitle.length ? inTitle : NAMED.filter(n => n[1].test(s)), named = all.length === 1 ? all[0] : null;
    f.neck = named?.[0]; f.neckText = f.depth > 1 ? hit[2] : named?.[2] || hit?.[2];
    const sl = SLEEVES.find(x => x[1].test(t.toLowerCase())) || SLEEVES.find(x => x[1].test(s));
    // "Bold" needs proof: the title, or a plain statement about sleeves or neck. Passing words in the text do not count.
    const tl = t.toLowerCase(), cover = /jacket|blazer|cardigan|shrug|cape\b/.test(tl);
    f.bare = NONE.test(tl) || (!cover && (/\bcrop(?!.*\b(shirt|sweater|hoodie|sweatshirt|jumper|kurta)\b)|backless|corset|bustier|\bmini\b|(off|one|cold)[- ]?shoulder|cut[- ]?out|sweetheart|plung|deep[- ]?(v|u|neck|back)|low[- ]?(back|neck)|open back/.test(tl)
      || (!SLEEVES.some(x => x[1].test(tl)) && !BIG.test(tl) && /\bsleeveless (neck|\w+ ?(kurt[ai]|top|dress|blouse|silhouette|design|style|cut|pattern))|sleeves?( length| type| style)?\s*[:-]?\s*(is )?sleeveless|(deep|plunging|halter|sweetheart)[- ](v[- ]?|u[- ]?)?neck/.test(s))));
    const named2 = SLEEVES.some(x => x[1].test(t.toLowerCase())); // sleeves in the title beat a stray word in the text
    f.sleeve = NONE.test(named2 ? t.toLowerCase() : s) ? 'none' : BIG.test(s) ? 'balloon' : sl ? sl[0] : null;
    f.sleeveText = f.sleeve === 'none' ? 'Sleeveless' : f.sleeve === 'balloon' ? 'Full sleeves' : sl?.[2];
    f.crop = CROP.test(s);
  }
  // A kurta is long unless the shop says otherwise. A kurti or tunic is long only when it says so.
  if (type === 'kurti' && !/short|hip[- ]length|thigh|\btop\b/i.test(s) && !/kurti|tunic/i.test(t)) f.right = false;
  if (type === 'kurti' && !/short/i.test(t) && /(calf|ankle|knee|below knee|full)[- ]length|length\s*[:-]?\s*(4[0-9]|5[0-9])/i.test(s)) f.right = false;
  if (['coord', 'top', 'dress'].includes(type) && /\b(pyjamas?|pajamas?|pjs?|sleepwear|loungewear|nightwear|nightdress|sleep set)\b/i.test(s)) f.right = false; // satin sets are often nightwear
  if (type === 'coord') f.length = SHORT.test(s) || /\bshorts\b/.test(s) ? 'short' : 'long';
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
const LADDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'];
const rung = x => LADDER.indexOf(/^X{2,4}L$/.test(x) ? `${x.length - 1}XL` : /^[2-6]X$/.test(x) ? x + 'L' : x);
// Is her exact size listed? 'S-XL' covers everything in between. Shops that use numbers stay in, and the page says to check the chart.
export const fits = (sizes, size) => {
  if (!size) return true;
  const mine = LADDER.indexOf(size), l = letters(sizes);
  return !l.length || l.some(x => rung(x) === mine) || sizes.some(s => { const r = /^\W*(\w+)\s*(?:-|–|to)\s*(\w+)\W*$/i.exec(s), [a, b] = r ? [r[1], r[2]].map(x => rung(x.toUpperCase())) : [-1, -1]; return a >= 0 && b >= 0 && a <= mine && mine <= b; });
};
export const closeness = (f, piece) => (f.neck === piece.neck ? 0 : 1) + (f.sleeve === piece.sleeve ? 0 : 1);
// Does this product show something she added on?
export const shows = (f, tag) => ({ sleeveless: f.sleeve === 'none', balloon: f.sleeve === 'balloon', crop: !!f.crop, short: f.length === 'short', loud: f.loud, open: f.depth > 1 })[tag] || false;
export const facts = f => f.type === 'saree' ? ['Choose your own blouse'] : [f.neckText, f.sleeveText, f.length === 'long' ? 'Knee length or longer' : f.length === 'short' ? 'Above the knee' : ''].filter(Boolean);

// Try-on is for everyday, covered clothes only. A bare-shouldered piece with no stated neckline does not count.
export const covered = p => p.facts.right && (p.facts.depth ?? (p.facts.bare ? 9 : 0)) <= 1 && !p.facts.crop && p.facts.length !== 'short' && !/lingerie|bikini|swim|sheer|see[- ]through|corset|bodysuit|night|bra\b|bralette/i.test(p.title);
