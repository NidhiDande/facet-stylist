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
// Four people or characters for each style, and nobody in two styles: [name, why she is an icon of it, what to borrow].
export const ICONS = {
  uptown: [
    ['Blair Waldorf', 'Gossip Girl made her the face of prep.', 'Headbands, bow blouses, coloured tights and a belted coat.'],
    ['Cher Horowitz', 'Her yellow checked set in Clueless (1995) is still copied.', 'Matching checked sets with knee socks.'],
    ['Ali MacGraw', 'Love Story (1970) put the college look on screen.', 'A camel coat, knitted hat and long scarf.'],
    ['Rory Gilmore', 'Gilmore Girls made the school uniform cosy.', 'Pleated skirts, chunky knits and a big book bag.'],
  ],
  oldmoney: [
    ['Grace Kelly', 'The classic example, on screen and as Princess of Monaco.', 'Full skirts, neat gloves and a structured bag.'],
    ['Maharani Gayatri Devi', 'India’s own quiet luxury, decades before the phrase.', 'Pastel chiffon sarees with a single string of pearls.'],
    ['Catherine, Princess of Wales', 'Today’s most watched version of it.', 'Coat dresses and one colour from top to toe.'],
    ['Jackie Kennedy', 'Her White House years set the template.', 'Boxy jackets, a shift dress and big sunglasses.'],
  ],
  y2k: [
    ['Paris Hilton', 'The face of the 2000s.', 'Baby pink, velour sets and a tiny bag.'],
    ['Poo, Kabhi Khushi Kabhie Gham', 'Kareena Kapoor’s 2001 role is India’s Y2K queen.', 'Strappy crop tops, mini skirts and full confidence.'],
    ['Britney Spears', 'Her early 2000s stage and street looks defined the era.', 'Low-rise denim with a baby tee.'],
    ['Elle Woods', 'Legally Blonde (2001) made pink look clever.', 'Head-to-toe pink and fitted jackets.'],
  ],
  coquette: [
    ['Lana Del Rey', 'The muse people name first for this look.', 'Hair ribbons and vintage tea dresses.'],
    ['Sabrina Carpenter', 'She wears it on stage today.', 'Babydoll shapes, heart cut-outs and pastel satin.'],
    ['Marie Antoinette', 'Sofia Coppola’s 2006 film is a mood board for it.', 'Bows, ruffles and sugary pastels.'],
    ['Brigitte Bardot', 'She wore pink gingham and lace at her 1959 wedding.', 'Gingham, ballet flats and a bow in your hair.'],
  ],
  romantic: [
    ['Monica Bellucci', 'Old Italian film glamour, still going strong.', 'Corseted black dresses and an open neckline.'],
    ['Aishwarya Rai Bachchan', 'Two decades of grand Cannes gowns.', 'Flowing gowns and sarees in rich colour.'],
    ['Sophia Loren', 'The 1950s original.', 'A nipped waist, soft skirt and winged liner.'],
    ['Madhubala', 'Soft-focus romance from Hindi cinema’s golden age.', 'Light drapes, loose curls and jhumkas.'],
  ],
  boho: [
    ['Sienna Miller', 'She led the boho-chic wave of the mid-2000s.', 'Coin belts, tiered skirts and worn-in boots.'],
    ['Kate Moss', 'Her festival looks made it cool.', 'A slip dress, fringed waistcoat and boots.'],
    ['Zeenat Aman', 'Hare Rama Hare Krishna (1971) brought the hippie look to India.', 'Beads, printed kurtas and big tinted glasses.'],
    ['Talitha Getty', 'Her 1960s Marrakech photos started it.', 'A long kaftan or embroidered coat over simple clothes.'],
  ],
  parisian: [
    ['Jane Birkin', 'Born in London, but the name everyone mentions.', 'Straight jeans, a white tee and a basket bag.'],
    ['Inès de La Fressange', 'Model and author of a guide to Paris style.', 'A navy blazer, cropped trousers and loafers.'],
    ['Audrey Hepburn', 'Funny Face (1957) is the whole look in one film.', 'Slim black trousers, a boat neck and ballet flats.'],
    ['Jeanne Damas', 'The modern French-girl reference.', 'A small floral dress, a cardigan and red lipstick.'],
  ],
  minimal: [
    ['Carolyn Bessette-Kennedy', 'She defined it in the 1990s.', 'Plain slips, crisp white shirts and no logos.'],
    ['Gwyneth Paltrow', 'Her 1990s looks are still pinned today.', 'Clean columns in one pale tone.'],
    ['Phoebe Philo', 'The designer whose Céline years shaped modern minimalism.', 'Wide trousers, a fine knit and white trainers.'],
    ['Rosie Huntington-Whiteley', 'A wardrobe built on neutrals.', 'Cream on beige, with one good coat.'],
  ],
  tailored: [
    ['Victoria Beckham', 'Her own label is built on it.', 'Long trousers over heels and a sharp shoulder.'],
    ['Diane Keaton', 'Annie Hall (1977) put waistcoats and ties on women.', 'A waistcoat, loose trousers and a wide belt.'],
    ['Marlene Dietrich', 'She wore suits when few women did.', 'A full suit with a soft white shirt.'],
    ['Cate Blanchett', 'She picks trouser suits even for the red carpet.', 'A matching suit in an unexpected colour.'],
  ],
  dramatic: [
    ['Grace Jones', 'She set the standard in the 1980s.', 'Hoods, big shoulders and bare, clean colour.'],
    ['Zendaya', 'Today’s example: every red carpet has a theme.', 'One sculpted piece and nothing competing.'],
    ['Morticia Addams', 'The most famous black dress on television.', 'Floor-length black with long, narrow sleeves.'],
    ['Sonam Kapoor', 'She turned Indian red carpets into fashion moments.', 'A cape, a dramatic sleeve or a giant skirt.'],
  ],
};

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
