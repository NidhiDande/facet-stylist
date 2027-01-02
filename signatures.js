// What makes each style itself. These pieces belong to one style only, so the styles never share them.
// name | kind | places | neck | depth | sleeve | detail | words the shop must use
const rows = {
  uptown: `
Collared knit sweater|top|cfw|collar|0|long|buttons|collar|polo
Bow-neck blouse|top|cfwd|crew|0|long|bow|bow|pussy
Argyle or cable knit sweater|top|cf|crew|0|long|argyle|argyle|cable|preppy|varsity
Contrast-collar cardigan|top|cfwd|crew|0|long|buttons|contrast|tipp|collar
Pleated check skirt, knee length|bottom|cfwd|||||knee pleat|check|plaid|tartan|pleat
Tweed A-line skirt|bottom|cfwd|||||knee tweed|tweed|houndstooth|check
Collared fit-and-flare dress|dress|cfwd|collar|0|elbow|knee seams|collar
Houndstooth or check dress with sleeves|dress|cfwd|crew|0|long|knee seams|houndstooth|check|plaid|tweed
Black Mary Jane shoes|shoe|cfwd|||||maryjane|mary
Bow top-handle bag|bag|cfwd|||||bag|bow|scarf|top handle|handle`,
  oldmoney: `
Cable knit sweater in cream|top|cfw|crew|0|long|rib|cable|knit
Linen or cotton button-down shirt|top|cfw|collar|0|long|placket|linen|cotton|poplin
Fine knit polo sweater|top|cfwd|collar|0|long|buttons|polo|collar
Satin shirt in ivory|top|wd|collar|0|long|placket|satin|silk
Pleated high-waist trousers|bottom|cfwd|||||wide pleat|pleat
Pleated midi skirt in neutral|bottom|cfwd|||||midi pleat|pleat
Linen blend shirt dress|dress|cfw|collar|0|elbow|midi placket belt|linen|cotton
Knit polo midi dress|dress|cfwd|collar|0|long|midi|knit|polo
Horsebit loafers|shoe|cfwd|||||loafer|loafer|horsebit
Structured leather-look handbag|bag|cfwd|||||bag|structured|satchel|handle|leather`,
  y2k: `
Fitted baby polo top|top|cfw|collar|0|short|buttons|polo|baby|fitted
Graphic baby tee|top|cf|crew|0|short|plain|baby|crop|shrunken|y2k
Ruched fitted top with sleeves|top|cfwd|square|1|long|ruche|ruch|gather
Asymmetric-neck fitted top with sleeves|top|cfd|crew|0|long|plain|asymmetric|fitted|ribbed
Contrast-stitch raglan top|top|cf|crew|0|short|plain|contrast|raglan|ringer
Low-rise flared jeans|bottom|cfd|||||flare denim|flare|bootcut|bell
Satin midi skirt, low waist|bottom|cfwd|||||midi|satin|slip
Baggy cargo or parachute pants|bottom|cf|||||wide|cargo|parachute|baggy
Ruched bodycon midi dress with sleeves|dress|cfd|square|1|short|ruche midi|ruch|bodycon|gather
Fitted flared-hem midi dress with sleeves|dress|cfwd|square|1|short|midi seams|fit|flare|bodycon
Butterfly or graphic print midi dress|dress|cfd|crew|0|short|midi|butterfly|graphic|mesh
Flared high-waist trousers|bottom|cfwd|||||wide flare|flare|bootcut|bell
Chunky heeled loafers|shoe|cfwd|||||loafer|loafer
Retro sneakers|shoe|cf|||||sneaker|retro|sneaker
Baguette shoulder bag|bag|cfwd|||||bag|baguette|shoulder`,
  coquette: `
Lace-trim blouse with sleeves|top|cfwd|crew|0|elbow|lace|lace|eyelet|schiffli
Bow-front top with sleeves|top|cfd|square|1|short|bow|bow|ribbon
Ditsy floral blouse|top|cfw|square|1|elbow|plain|floral|ditsy|flower
Pearl-button pointelle cardigan|top|cfd|crew|0|long|buttons|pearl|pointelle|crochet|lace
Ruffle midi skirt in pastel|bottom|cfwd|||||midi tier|ruffle|frill|tier|lace
Floral midi skirt|bottom|cfwd|||||midi|floral|flower
Floral tea dress with puff detail|dress|cfd|square|1|short|midi buttons|floral|flower
Lace-collar midi dress|dress|cfwd|crew|0|elbow|midi lace|lace|collar|eyelet
Bow ballet flats|shoe|cfwd|||||ballet|bow|ribbon|ballet|ballerina
Pearl or quilted mini bag|bag|cfwd|||||bag|pearl|quilt|bow|heart`,
  romantic: `
Draped cowl-neck top with sleeves|top|cfd|softv|1|long|drape|drap|cowl
Chiffon blouse with soft ruffles|top|cfwd|softv|1|long|drape|chiffon|georgette|ruffle
Draped velvet top with sleeves|top|fd|softv|1|long|drape|velvet
Rose print wrap blouse|top|cfwd|softv|1|elbow|wrap|floral|rose|flower
Floral wrap midi skirt|bottom|cfwd|||||midi wrap|floral|wrap|flower
Satin midi skirt in wine|bottom|fwd|||||midi|satin|silk
Flowing chiffon maxi skirt|bottom|cfwd|||||maxi|chiffon|georgette|flowy|flow
Floral chiffon midi dress with sleeves|dress|cfd|softv|1|elbow|midi wrap|chiffon|georgette|floral
Ruffle wrap midi dress|dress|fwd|softv|1|elbow|midi wrap|ruffle|wrap
Strappy low heels|shoe|cfwd|||||heel|heel|strap
Soft slouchy shoulder bag|bag|cfwd|||||bag|slouch|hobo|soft|ruched`,
  boho: `
Embroidered boho blouse|top|cfwd|softv|1|elbow|embroider|embroider|boho|bohemian|kantha
Block print cotton top|top|cfw|softv|1|elbow|plain|block print|blockprint|hand ?print|ikat|indigo|boho|ajrakh|kalamkari
Boho crochet top with sleeves|top|cfd|crew|0|short|plain|crochet|macrame
Paisley print tunic top|top|cfw|softv|1|long|plain|paisley|ethnic|boho|bohemian|tribal
Mirror work boho top|top|cfd|softv|1|elbow|embroider|mirror|gamthi|kutch|embroider
Tiered printed maxi skirt|bottom|cfwd|||||maxi tier|tier|boho|block|bohemian
Embroidered or printed palazzo pants|bottom|cfwd|||||wide|palazzo|embroider|print|boho
Flared bell-bottom jeans|bottom|cfd|||||flare denim|flare|bell|bootcut
Embroidered boho maxi dress|dress|cfwd|softv|1|elbow|maxi embroider|embroider|boho|bohemian
Tiered block print midi dress|dress|cfwd|softv|1|elbow|midi tier|tier|block|boho|ikat|hand
Kolhapuri sandals|shoe|cfwd|||||jutti|kolhapuri
Suede ankle boots with fringe|shoe|fd|||||boot|suede|fringe|boho
Embroidered jhola or tote bag|bag|cfwd|||||bag|embroider|jhola|boho|ikat|block|woven|jute|crochet|mirror
Fringe sling bag|bag|cfd|||||bag|fringe|tassel|boho`,
  parisian: `
Breton striped top|top|cfw|boat|0|long|stripe|stripe|breton
Fitted black turtleneck|top|cfwd|crew|0|long|plain|turtle|high neck|mock|roll
White poplin shirt, relaxed collar|top|cfw|collar|0|long|placket|white
Short boucle jacket|top|cfwd|crew|0|long|tweed buttons|tweed|boucle|textured
Navy high-waist sailor trousers|bottom|cfwd|||||wide|button|sailor|wide|high
Straight ankle-length jeans|bottom|cfd|||||straight denim|straight|ankle
Slim cigarette trousers in black|bottom|cfwd|||||slim|cigarette|slim|tapered|ankle
Black midi dress with white collar|dress|cfwd|collar|0|elbow|midi|collar
Polka dot midi dress with sleeves|dress|cfwd|softv|1|elbow|midi|polka|dot
Pointed ballet flats|shoe|cfwd|||||ballet|ballet|ballerina|flat
Black crescent shoulder bag|bag|cfwd|||||bag|crescent|shoulder|half ?moon|hobo`,
  minimal: `
Plain crew-neck ribbed top|top|cf|crew|0|long|plain|rib|plain|solid
Solid mock-neck top|top|cfwd|crew|0|long|plain|mock|high neck|solid|turtle
Clean collarless shirt|top|cfwd|crew|0|long|placket|band|mandarin|collarless|solid
Solid cotton oversized-cuff shirt|top|cfw|collar|0|long|placket|solid|plain
Solid straight trousers|bottom|cfwd|||||straight|straight|solid
Solid wide-leg linen trousers|bottom|cfwd|||||wide|linen|solid|wide
Plain column midi skirt|bottom|cfwd|||||column|straight|pencil|column|solid|knit
Solid ribbed midi dress with sleeves|dress|cfwd|crew|0|long|column rib|rib|solid|knit
Solid A-line midi dress, no print|dress|cfwd|crew|0|elbow|midi seams|solid|plain
Plain white sneakers|shoe|cf|||||sneaker|white|solid|plain
Plain square-toe flats|shoe|fwd|||||ballet|square|solid|plain|flat
Plain minimal tote|bag|cfwd|||||bag|tote|minimal|plain`,
  tailored: `
Single-breasted blazer|top|cwd|softv|1|long|lapel buttons|blazer
Fitted waistcoat top with sleeves|top|cfwd|softv|1|long|lapel buttons|waistcoat|vest|tailored
Pinstripe shirt|top|cfw|collar|0|long|placket|stripe|pinstripe
Darted formal shirt|top|cfw|collar|0|long|placket seams|formal|work|office|dart|tailored
Pinstripe wide-leg trousers|bottom|cfwd|||||wide|stripe|pinstripe
Tailored formal trousers|bottom|cfwd|||||straight|tailored|formal|office
Blazer dress with sleeves|dress|fwd|softv|1|long|lapel midi|blazer|lapel|double
Belted formal sheath dress|dress|cfwd|crew|0|elbow|belt column|belt|formal|sheath|office
Pointed block heels|shoe|fwd|||||heel|block|pointed|heel
Black formal loafers|shoe|cfw|||||loafer|loafer
Sleek structured shoulder bag|bag|cfwd|||||bag|structured|sleek|satchel|flap
Structured laptop or work bag|bag|cfw|||||bag|laptop|work|office|structured|satchel`,
  dramatic: `
Black asymmetric top with sleeves|top|cfd|crew|0|long|drape|asymmetric|one side|drap
Leather-look fitted jacket|top|cfd|collar|0|long|zip|leather|biker|moto
Animal print top with sleeves|top|fwd|crew|0|long|plain|leopard|animal|zebra|snake
High-neck ruched black top|top|cfwd|crew|0|long|ruche|ruch|gather
Leather-look straight trousers|bottom|cfd|||||straight|leather|coated|faux
Black wide-leg trousers, high waist|bottom|cfwd|||||wide|black
Black long column skirt|bottom|cfwd|||||column|black
Asymmetric draped midi dress with sleeves|dress|fwd|crew|0|long|column drape|asymmetric|drap
Bold abstract print maxi dress with sleeves|dress|cfd|crew|0|long|maxi|abstract|bold|print
Chunky black boots|shoe|cfwd|||||boot|chunky|platform|combat|boot
Studded black shoulder bag|bag|cfwd|||||bag|stud|chain|metal|croc`,
};
const words = s => s.split(' ').filter(Boolean);
// Bottoms, shoes and bags leave neck, depth and sleeve empty.
export const SIGNATURES = Object.entries(rows).flatMap(([id, text]) => text.trim().split('\n').map(r => {
  const [name, kind, places, neck, depth, sleeve, ...rest] = r.split('|').filter((x, i) => x || i < 6);
  return { name, kind, places, styles: [id], signature: id, neck, depth: +depth || 0, sleeve, detail: words(rest[0]), must: rest.slice(1).join('|'), flatters: [], why: '', tags: [] };
}));
// How strongly a listing speaks each style's language. The shop's title counts most.
const SPEAKS = {
  uptown: /preppy|prep\b|college|argyle|cable[- ]knit|plaid|tartan|houndstooth|peter pan|varsity|contrast (?:collar|cuff|trim|tipp)\w*|pleated|headband|check(?:s|ed|ered)?\b|tweed|corduroy|collared/gi,
  oldmoney: /old money|classic|timeless|cashmere|linen|cable[- ]knit|polo|ivory|camel|tweed|heritage|refined|understated|loafer|pleat(?:ed|s)?|wide[- ]leg/gi,
  y2k: /y2k|baby[- ]?tee|2000s|low[- ]rise|cargo|parachute|butterfly(?![- ]sleeve)|graphic|bodycon|baguette|denim|streetwear|ruched|rhinestone|halter|corset|cropped|crop top|bootcut|flared? (?:jeans|pants|trousers)|mesh|velour|mini skirt|baby doll|asymmetric|one[- ]shoulder|retro/gi,
  coquette: /coquette|bow\b|ribbon|lace|pearl|ditsy|floral|ruffle|frill|eyelet|schiffli|dainty|pastel|pink|girly|feminine/gi,
  romantic: /romantic|chiffon|georgette|velvet|drape|drapey|cowl|satin|flowy|flowing|rose|wine|burgundy|ruffle|wrap/gi,
  boho: /boho|bohemian|crochet|embroider|paisley|tassel|fringe|tiered|block[- ]?print|hand[- ]?(block|print|made|woven|craft)|ikat|ajrakh|kalamkari|kantha|mirror[- ]?work|suede|kolhapuri|jhola|macrame|folk|tribal|gypsy|artisan|peasant|bell[- ]bottom|jute/gi,
  parisian: /paris|french|breton|stripe|turtleneck|beret|trench|polka|ballet|boucl[eé]|cigarette|gold[- ](?:tone )?button|mock neck|high neck|chic/gi,
  minimal: /minimal|solid|plain|clean|simple|basic|essential|everyday|seamless|understated|neutral/gi,
  tailored: /tailored|blazer|lapel|formal|office|workwear|pinstripe|structured|waistcoat|trouser|double[- ]breasted|crease/gi,
  dramatic: /dramatic|statement|bold|asymmetric|leather|leopard|animal print|zebra|sculpt|edgy|stud|chunky|platform|metallic|abstract/gi,
};
// Words every shop uses for everything. They hint at a style but never prove it: a graphic tee is not Y2K, a classic tee is not old money.
const WEAK = { uptown: /college|prep\b|collared/i, oldmoney: /classic|timeless|refined|loafer|wide[- ]leg/i, y2k: /graphic|denim|streetwear|cropped|asymmetric|retro/i, coquette: /floral|pink|feminine|pastel/i, romantic: /rose|wrap|wine|burgundy|satin|flowy|flowing/i, boho: /embroider|artisan|folk/i, parisian: /chic|french/i, tailored: /formal|office|trouser/i, dramatic: /bold|statement|stud|platform|abstract/i, minimal: /simple|everyday|clean/i };
const TEE = /\bt[- ]?shirts?\b|\btees?\b|\btank/i;
const AGAINST = { boho: /formal|office|blazer|pinstripe|tailored|bodycon|contrast collar|corporate/i, minimal: /print|floral|embroider|ruffle|sequin|lace|bow\b|graphic|stripe|check/i, oldmoney: /graphic|slogan|neon|bodycon|ripped|distress|puff|peplum|sequin|print|tropical|abstract|floral|dalmatian|animal|leopard|sneaker|embroider|\bcrop|net skirt|co-?ord/i, tailored: /floral|ruffle|boho|graphic|smock|lace/i,
  coquette: /leather|biker|formal|office|cargo|animal|leopard/i, uptown: /boho|ripped|distress|cargo|leopard|biker/i, parisian: /boho|neon|sequin|cargo|tribal/i, romantic: /cargo|formal|graphic|sneaker|biker|office/i, y2k: /formal|office|linen|tribal|(?:regular|relaxed|loose|straight)[- ]fit(?!.*(?:jean|pant|cargo|denim))|oversized?.*(?:t-?shirt|tee)/i, dramatic: /pastel|ditsy|dainty|peter pan|boho/i };
// Old money and minimal are quiet styles, so a print mentioned only in the description counts against them too.
const CALM = ['oldmoney', 'minimal'], LOUD_PRINT = /\b(all[- ]?over|abstract|tropical|floral|botanical|leaf|graphic|bold)[- ]+(\w+[- ])?print|\bprinted\b/i;
export function speaks(title, text) {
  const found = (s, id) => [...new Set((s.match(SPEAKS[id]) || []).map(x => x.toLowerCase()))], strong = (s, id) => found(s, id).filter(w => !WEAK[id].test(w)).length;
  const count = (s, id) => { const all = found(s, id).length, sure = strong(s, id); return sure + (all - sure) * .45; };
  return Object.fromEntries(Object.keys(SPEAKS).map(id => [id, Math.min(3, 2 * count(title, id) + .5 * count(text, id)) - (id !== 'minimal' && TEE.test(title) && !strong(title, id) ? 2 : 0) - (AGAINST[id].test(title) ? 2 : 0) - (CALM.includes(id) && LOUD_PRINT.test(text) ? 2.5 : 0)]));
}
// Lower is better: says "this style", and not "another style more".
export const vibe = (said, id) => said ? -.6 * Math.max(-2, Math.min(3, said[id])) + .35 * Math.max(0, Math.max(...Object.values(said)) - Math.max(0, said[id])) : 0;
// Added to a shared idea's search, so "wrap top" means something different in each style.
export const SEARCH = { uptown: 'preppy', oldmoney: 'classic', y2k: 'y2k', coquette: 'coquette', romantic: 'romantic', boho: 'bohemian', parisian: 'french style', minimal: 'minimalist solid', tailored: 'tailored', dramatic: 'statement' };
