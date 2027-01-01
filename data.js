// All the fashion knowledge lives here. Edit this file to change what Facet recommends.

// Each trait runs 0..1. low/high are the slider ends; lowWhy/highWhy finish "because of ...".
export const TRAITS = [
  { id: 'jaw', name: 'Jaw', low: 'Rounded', high: 'Angular', lowWhy: 'your rounded jaw', highWhy: 'your angular jaw' },
  { id: 'chin', name: 'Chin', low: 'Soft', high: 'Pointed', lowWhy: 'your soft chin', highWhy: 'your pointed chin' },
  { id: 'eyes', name: 'Eyes', low: 'Round', high: 'Narrow', lowWhy: 'your round, open eyes', highWhy: 'your narrow, defined eyes' },
  { id: 'brows', name: 'Brows', low: 'Straight', high: 'Arched', lowWhy: 'your straight brows', highWhy: 'your arched brows' },
  { id: 'lips', name: 'Lips', low: 'Fine', high: 'Full', lowWhy: 'your fine lips', highWhy: 'your full lips' },
  { id: 'length', name: 'Face length', low: 'Short', high: 'Long', lowWhy: 'your compact face shape', highWhy: 'your long face shape' },
  { id: 'scale', name: 'Eyes and mouth', low: 'Petite', high: 'Prominent', lowWhy: 'your petite features', highWhy: 'your prominent features' },
];

// How each trait moves you on the map. x: soft to sharp. y: delicate to bold.
export const WEIGHTS = {
  x: { jaw: .34, chin: .22, eyes: .18, brows: .14, lips: -.12 },
  y: { length: .4, scale: .35, lips: .25 },
};

// site: the lavender family each style gives the page (soft, deep, bright). finish: the last touch on every look.
export const STYLES = [
  { id: 'uptown', name: 'Uptown prep', x: .38, y: .2, line: 'Blair Waldorf polish: collars, bows, fitted knits and a good coat.', finish: 'Velvet headband and opaque tights', site: ['#ece2fb', '#432874', '#c4a2f7'] },
  { id: 'oldmoney', name: 'Old money', x: .46, y: .42, line: 'Quiet, lasting pieces in beautiful fabric. No logos.', finish: 'Small gold hoops and a leather watch', site: ['#e8e6f6', '#33305f', '#b3aeea'] },
  { id: 'y2k', name: 'Polished Y2K', x: .6, y: .7, line: 'The fun of 2002 in shapes you can wear to class.', finish: 'Tinted sunglasses and a butterfly clip', site: ['#f6e0fa', '#6a2383', '#e3a0f3'] },
  { id: 'coquette', name: 'Coquette', x: .14, y: .22, line: 'Bows, lace edges, small prints and a neat waist.', finish: 'Satin hair ribbon and pearl studs', site: ['#f8e6f6', '#74336f', '#eab0e4'] },
  { id: 'romantic', name: 'Romantic', x: .2, y: .8, line: 'Draped fabric and rich colour that move with you.', finish: 'Drop earrings and soft waves', site: ['#f0dcf4', '#5c2368', '#d99be8'] },
  { id: 'boho', name: 'Boho', x: .4, y: .84, line: 'Easy layers, texture and movement.', finish: 'Layered pendants and a woven belt', site: ['#ebe1ee', '#503a5f', '#c8a9d8'] },
  { id: 'parisian', name: 'Parisian', x: .72, y: .18, line: 'Neat, slim and a little boyish.', finish: 'Silk neck scarf and red lipstick', site: ['#e3e6fb', '#2f3478', '#a9b2f5'] },
  { id: 'minimal', name: 'Minimal', x: .66, y: .46, line: 'Plain fabric and exact cut, almost no decoration.', finish: 'One silver cuff', site: ['#efecf5', '#3a3547', '#bfb4da'] },
  { id: 'tailored', name: 'Tailored', x: .86, y: .54, line: 'Structure, strong shoulders and pressed edges.', finish: 'Slim belt and a sleek low bun', site: ['#e1e0f0', '#2b2a50', '#aaa6e0'] },
  { id: 'dramatic', name: 'Dramatic', x: .86, y: .88, line: 'Long lines, deep contrast, one statement.', finish: 'Sculptural earrings', site: ['#e6d6f8', '#34125c', '#bb86fa'] },
];

// Matched on dressing style, never on face photos. Positions are editorial judgement.
export const ICONS = [
  { name: 'Blair Waldorf, Gossip Girl', style: 'uptown', x: .38, y: .18, borrow: 'Headbands, bow blouses, coloured tights and a belted coat.' },
  { name: 'Cher Horowitz, Clueless', style: 'uptown', x: .5, y: .26, borrow: 'Matching checked sets with knee socks.' },
  { name: 'Elle Woods, Legally Blonde', style: 'y2k', x: .54, y: .66, borrow: 'Head-to-toe pink, fitted jackets and a tiny bag.' },
  { name: 'Paris Hilton', style: 'y2k', x: .62, y: .74, borrow: 'Baby pink, velour sets and a little sparkle.' },
  { name: 'Sabrina Carpenter', style: 'coquette', x: .12, y: .2, borrow: 'Babydoll shapes, heart cut-outs and pastel satin.' },
  { name: 'Alia Bhatt', style: 'coquette', x: .24, y: .3, borrow: 'Fresh florals and pastels with very light jewellery.' },
  { name: 'Lana Del Rey', style: 'coquette', x: .18, y: .46, borrow: 'Hair ribbons and vintage tea dresses.' },
  { name: 'Monica Bellucci', style: 'romantic', x: .22, y: .84, borrow: 'Corseted black dresses and an open neckline.' },
  { name: 'Aishwarya Rai Bachchan', style: 'romantic', x: .14, y: .72, borrow: 'Grand gowns and sarees in saturated colour.' },
  { name: 'Lupita Nyong’o', style: 'romantic', x: .34, y: .88, borrow: 'Jewel-bright colour worn head to toe.' },
  { name: 'Sienna Miller', style: 'boho', x: .4, y: .6, borrow: 'Coin belts, tiered skirts and worn-in boots.' },
  { name: 'Florence Welch', style: 'boho', x: .46, y: .8, borrow: 'Sweeping sleeves and floor-length prints.' },
  { name: 'Catherine, Princess of Wales', style: 'oldmoney', x: .46, y: .42, borrow: 'Coat dresses and one colour from top to toe.' },
  { name: 'Grace Kelly', style: 'oldmoney', x: .4, y: .32, borrow: 'Full skirts, neat gloves and a structured bag.' },
  { name: 'Audrey Hepburn', style: 'parisian', x: .7, y: .22, borrow: 'Slim cropped trousers, boat necks and ballet flats.' },
  { name: 'Alexa Chung', style: 'parisian', x: .64, y: .12, borrow: 'Collars, short hemlines and boyish loafers.' },
  { name: 'Carolyn Bessette-Kennedy', style: 'minimal', x: .62, y: .48, borrow: 'Plain slips, crisp white shirts, no logos.' },
  { name: 'Gwyneth Paltrow', style: 'minimal', x: .56, y: .54, borrow: 'Clean columns in one pale tone.' },
  { name: 'Victoria Beckham', style: 'tailored', x: .82, y: .5, borrow: 'Long trousers over heels and a sharp shoulder.' },
  { name: 'Cate Blanchett', style: 'tailored', x: .88, y: .62, borrow: 'Full trouser suits, even on a red carpet.' },
  { name: 'Zendaya', style: 'dramatic', x: .78, y: .82, borrow: 'Sculpted, theme-driven gowns and exact tailoring.' },
  { name: 'Tilda Swinton', style: 'dramatic', x: .94, y: .84, borrow: 'Architectural coats and severe, clean colour.' },
];

export const OCCASIONS = [['c','College'],['f','Café'],['w','Work'],['d','Date night'],['p','Wedding or party']];

export const NECKLINES = ['Covered', 'Modest', 'Open', 'Anything'];
// Hidden until she adds them on. prefs.limits holds the ones she has NOT added.
// Three ready-made answers to "how much do I want to show?". She can still change each rule by hand.
export const COVER = [['modest', 'Modest'], ['mix', 'A mix'], ['bold', 'Bold']];
export const coverRules = id => id === 'modest' ? { depth: 1, limits: LIMITS.map(l => l[0]), bold: false } : { depth: 3, limits: ['loud'], bold: id === 'bold' };
export const coverOf = p => p.depth <= 1 && p.limits.length === LIMITS.length ? 'modest' : p.bold ? 'bold' : 'mix';
export const LIMITS = [['sleeveless','Add sleeveless'],['balloon','Add balloon sleeves'],['crop','Add crop tops'],['short','Add short lengths'],['loud','Add sparkle']];
// Body shapes.
// like / avoid: cuts and details (see the tags in pieces.js) that help or fight this shape.
export const SHAPES = [
  { id: 'hourglass', name: 'Hourglass', line: 'Bust and hips are close, with a clearly smaller waist.',
    tip: 'Waist detail follows your natural line. Fitted or easy, both are yours to wear.',
    like: ['wrap', 'belt', 'seams', 'bow2', 'ruche', 'softv', 'square'], avoid: ['loose'], why: 'defines your waist without pulling at your bust or hips' },
  { id: 'pear', name: 'Pear', line: 'Hips are wider than bust and shoulders.',
    tip: 'Detail on top and skirts that swing both play well with your curves.',
    like: ['boat', 'square', 'peterpan', 'lapel', 'buttons', 'midi', 'wide', 'flare', 'knee'], avoid: ['slim', 'column'], why: 'gives you detail on top and movement below' },
  { id: 'apple', name: 'Apple', line: 'Fullest through the middle, often with great legs.',
    tip: 'Open the neckline a little and let fabric fall straight from the bust.',
    like: ['softv', 'ruche', 'drape', 'lapel', 'straight', 'knee'], avoid: ['belt', 'slim', 'bow2'], why: 'falls smoothly through your middle' },
  { id: 'rectangle', name: 'Rectangle', line: 'Bust, waist and hips are all close.',
    tip: 'Add shape with belts, pleats and texture, or enjoy long straight lines as they are.',
    like: ['belt', 'bow2', 'pleat', 'tier', 'ruche', 'peterpan', 'knee', 'tweed'], avoid: ['columnlong'], why: 'adds shape through seams, texture or volume' },
  { id: 'inverted', name: 'Inverted triangle', line: 'Shoulders or bust are wider than hips.',
    tip: 'Keep the top simple and give the skirt or trouser some volume.',
    like: ['softv', 'wide', 'flare', 'pleat', 'midi', 'tier', 'plain'], avoid: ['boat', 'lapel', 'bow', 'tweed'], why: 'stays simple on top and balances your shoulders' },
];
export const HEIGHTS = [['petite', 'Petite', 'Under 163 cm (5′4″). Regular lengths run long, so we look for petite sizes, high waists and lengths that need no hemming.'], ['average', 'Average', ''], ['tall', 'Tall', 'Over 173 cm (5′8″). Check sleeve and inseam lengths. Midis and full-length trousers are made for you.']];
export const SIZES = [['small', 'XS to M'], ['mid', 'L to XL'], ['plus', '2X and up']];
export const BODIES = [
  ['bust', 'Fuller bust', 'Fit the bust first, then have the waist taken in. Side darts or princess seams stop gaping. For tanks and camis, wider or adjustable straps give more support.'],
  ['tummy', 'Soft tummy', 'Ruching, wrap ties and higher waistbands sit smoothly when you sit down.'],
];

// All in centimetres. Common tailoring thresholds; a starting point, not a verdict.
export function shapeFrom({ bust, waist, hip }) {
  if (waist >= .93 * bust && waist >= .9 * hip) return 'apple'; // a straight figure is not an apple
  if (hip - bust >= 9) return 'pear';
  if (bust - hip >= 9) return 'inverted';
  return waist <= .77 * (bust + hip) / 2 ? 'hourglass' : 'rectangle';
}
// From common Indian size charts: the largest of the three decides.
export const sizeFrom = ({ bust, waist, hip }) => bust > 112 || waist > 97 || hip > 120 ? 'plus' : bust > 96 || waist > 81 || hip > 103 ? 'mid' : 'small';
export const heightFrom = cm => cm < 163 ? 'petite' : cm > 173 ? 'tall' : 'average';
