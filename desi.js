// Indian wear has its own styles. A Banarasi saree is not "Uptown prep".
// like: words in our own ideas. says: words a shop must use before we claim the match.
export const DESI = [
  { id: 'heritage', name: 'Royal heritage', what: 'The pieces families keep for generations: silk, zari, brocade and velvet in deep colours.', who: 'Rekha and her gold-bordered Kanjeevaram silk sarees.',
    like: /banarasi|kanji|zari|silk|chanderi|velvet|anarkali|angrakha|zardozi|potli|jutti/i, says: /banarasi|kan(ji|jee)varam|zari|brocade|\bsilk|velvet|chanderi|paithani|patola|royal|heritage|zardozi|anarkali|temple border/gi },
  { id: 'handloom', name: 'Handloom minimal', what: 'Quiet and breathable: linen, cotton, khadi and chikankari with very little decoration.', who: 'Vidya Balan, who is known for her handloom sarees.',
    like: /linen|solid|chikan|handloom|mandarin|pintuck|striped|collar|placket|shirt|straight|cotton trousers|sling|kolhapuri|potli/i, says: /linen|handloom|hand ?woven|khadi|chikan|solid|plain|cotton|mul ?mul|pin ?tuck|stripe/gi },
  { id: 'folk', name: 'Desi boho', what: 'Made by hand and full of pattern: block prints, ajrakh, bandhani, mirror work, jholas and kolhapuris.', who: 'Designer Ritu Kumar, who helped revive hand block printing from the 1960s.',
    like: /block|ajrakh|ikat|mirror|boho|kantha|jhola|kolhapuri|palazzo|quirky|bandhani|jutti|potli/i, says: /block[- ]?print|ajrakh|ikat|kalamkari|dabu|bandha?ni|bandhej|mirror[- ]?work|kantha|gamthi|boho|tribal|phulkari|patchwork|jaipuri|kolhapuri|jhola|indigo/gi },
  { id: 'pastel', name: 'Soft pastel', what: 'Light and dreamy: blush, mint and ivory with florals, organza and fine thread work.', who: 'Anushka Sharma, whose pale pink wedding lehenga in 2017 set off the pastel bride wave.',
    like: /floral|pink|georgette|gathered|flared|peplum|organza|lace|pastel|embroidered (straight|short|jutti|potli)|palazzo|jutti|sling/i, says: /pastel|blush|powder|mint|peach|lavender|lilac|ivory|baby pink|floral|organza|georgette|chiffon|thread ?work|lace|scallop/gi },
  { id: 'glam', name: 'Bollywood glam', what: 'Shine, flare and drama for the dance floor: lehengas, sequins and rich embroidery.', who: 'Madhuri Dixit, whose purple saree in Hum Aapke Hain Koun (1994) was copied everywhere.',
    like: /lehenga|sequin|velvet|sharara|embellish|black|heel|clutch|georgette|jutti|flared|sling/i, says: /lehenga|sequin|embellish|sharara|gharara|stone ?work|shimmer|heavy|party|bridal|cutdana|glam|metallic|mirror/gi },
  { id: 'fusion', name: 'Indo-western', what: 'Indian fabric in new shapes: co-ords, kurtis with jeans, jackets, capes and ready-to-wear sarees.', who: 'Sonam Kapoor, who made fusion looks a red carpet habit.',
    like: /indo|ready to wear|co-ord|denim|asymm|flared pants|jacket|fitted|cape|jeans|wide-leg|block heels|clutch|sling|jutti/i, says: /indo[- ]?western|fusion|co-?ord|jacket|cape|ready to wear|pre-?(draped|stitched)|dhoti|denim|asymm|contemporary|modern|short kurt[ai]/gi },
];
export const isDesi = p => p.mood === 'festive' || p.mood === 'kurti' || (p.mood === 'coord' && p.detail.includes('indian'));
// Where her western style leads, until she picks an Indian style herself.
export const DESI_FOR = { uptown: 'heritage', oldmoney: 'heritage', y2k: 'fusion', coquette: 'pastel', romantic: 'pastel', boho: 'folk', parisian: 'handloom', minimal: 'handloom', tailored: 'fusion', dramatic: 'glam' };
export const desiNow = s => s.desi || DESI_FOR[s.theme];
export const fitsDesi = (p, id) => p.detail.includes('blouse') || DESI.find(d => d.id === id).like.test(p.name);
export function speaksDesi(title, text) {
  const n = (s, re) => new Set((s.match(re) || []).map(x => x.toLowerCase())).size;
  return Object.fromEntries(DESI.map(d => [d.id, Math.min(3, 2 * n(title, d.says) + .5 * n(text, d.says))]));
}
