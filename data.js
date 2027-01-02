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
// People and film or drama characters for each style, and nobody in two styles: [name, why she is an icon of it, what to borrow, country].
export const ICONS = {
  uptown: [
    ['Bae, Call Me Bae', 'Ananya Panday’s 2024 heiress never repeats a polished look.', 'A fitted jacket, mini skirt and a neat top-handle bag.', 'India'],
    ['Shanaya, Student of the Year', 'Alia Bhatt’s 2012 role is Bollywood’s own rich-school girl.', 'Blazers, short skirts and a designer bag.', 'India'],
    ['Cha Eun-sang, The Heirs', 'The 2013 drama made its school uniform famous.', 'A blazer, check skirt and knitted vest.', 'Korea'],
    ['Blair Waldorf', 'Gossip Girl made her the face of prep.', 'Headbands, bow blouses, coloured tights and a belted coat.'],
    ['Cher Horowitz', 'Her yellow checked set in Clueless (1995) is still copied.', 'Matching checked sets with knee socks.'],
    ['Ali MacGraw', 'Love Story (1970) put the college look on screen.', 'A camel coat, knitted hat and long scarf.'],
    ['Rory Gilmore', 'Gilmore Girls made the school uniform cosy.', 'Pleated skirts, chunky knits and a big book bag.'],
  ],
  oldmoney: [
    ['Sharmila Tagore', '1960s film elegance that still looks expensive.', 'A plain saree, neat bouffant and winged liner.', 'India'],
    ['Maharani Gayatri Devi', 'India’s own quiet luxury, decades before the phrase.', 'Pastel chiffon sarees with a single string of pearls.', 'India'],
    ['Hong Hae-in, Queen of Tears', 'Kim Ji-won’s 2024 heiress dresses in perfect, calm tailoring.', 'One colour head to toe, a tweed jacket and a small bag.', 'Korea'],
    ['Bihter, Aşk-ı Memnu', 'Beren Saat’s role is Turkish drama’s best-known wardrobe.', 'A simple, well-cut dress and fine jewellery.', 'Türkiye'],
    ['Grace Kelly', 'The classic example, on screen and as Princess of Monaco.', 'Full skirts, neat gloves and a structured bag.'],
    ['Catherine, Princess of Wales', 'Today’s most watched version of it.', 'Coat dresses and one colour from top to toe.'],
    ['Jackie Kennedy', 'Her White House years set the template.', 'Boxy jackets, a shift dress and big sunglasses.'],
  ],
  y2k: [
    ['Tina, Kuch Kuch Hota Hai', 'Rani Mukerji’s 1998 college looks are pure late-90s cool.', 'A mini dress, a choker and straight hair.', 'India'],
    ['Poo, Kabhi Khushi Kabhie Gham', 'Kareena Kapoor’s 2001 role is India’s Y2K queen.', 'Strappy crop tops, mini skirts and full confidence.', 'India'],
    ['Jun Ji-hyun, My Sassy Girl', 'The 2001 film made her Korea’s girl of the moment.', 'A fitted knit, denim and a small shoulder bag.', 'Korea'],
    ['Paris Hilton', 'The face of the 2000s.', 'Baby pink, velour sets and a tiny bag.'],
    ['Britney Spears', 'Her early 2000s stage and street looks defined the era.', 'Low-rise denim with a baby tee.'],
    ['Elle Woods', 'Legally Blonde (2001) made pink look clever.', 'Head-to-toe pink and fitted jackets.'],
  ],
  coquette: [
    ['Alia Bhatt', 'Fresh, sweet and never overdone.', 'Small florals and pastels with very light jewellery.', 'India'],
    ['Dimple Kapadia in Bobby', 'Her 1973 debut started a teen fashion craze.', 'Polka dots, a tied-up blouse and a hair bow.', 'India'],
    ['Shin Ha-ri, Business Proposal', 'Kim Se-jeong’s 2022 rom-com wardrobe is soft and sweet.', 'A pale cardigan, a bow detail and a flippy skirt.', 'Korea'],
    ['Eda Yıldız, Love Is in the Air', 'Hande Erçel’s flower-loving heroine, copied by fans everywhere.', 'A floral mini dress with loose, shiny waves.', 'Türkiye'],
    ['Lana Del Rey', 'The muse people name first for this look.', 'Hair ribbons and vintage tea dresses.'],
    ['Sabrina Carpenter', 'She wears it on stage today.', 'Babydoll shapes, heart cut-outs and pastel satin.'],
    ['Marie Antoinette', 'Sofia Coppola’s 2006 film is a mood board for it.', 'Bows, ruffles and sugary pastels.'],
    ['Brigitte Bardot', 'She wore pink gingham and lace at her 1959 wedding.', 'Gingham, ballet flats and a bow in your hair.'],
  ],
  romantic: [
    ['Rekha', 'Silk, gold and red lipstick, unmistakably hers.', 'A Kanjeevaram saree, flowers in your hair and a bold lip.', 'India'],
    ['Aishwarya Rai Bachchan', 'Two decades of grand Cannes gowns.', 'Flowing gowns and sarees in rich colour.', 'India'],
    ['Madhubala', 'Soft-focus romance from Hindi cinema’s golden age.', 'Light drapes, loose curls and jhumkas.', 'India'],
    ['Sridevi', 'Her chiffon sarees in Chandni (1989) set a trend.', 'A plain chiffon saree in one soft colour.', 'India'],
    ['Jang Man-wol, Hotel del Luna', 'IU’s 2019 role is vintage film glamour in every scene.', 'A rich velvet dress, a hat and a deep red lip.', 'Korea'],
    ['Hürrem, Magnificent Century', 'Meryem Uzerli’s Ottoman gowns were seen around the world.', 'Jewel colours, a square neckline and statement earrings.', 'Türkiye'],
    ['Monica Bellucci', 'Old Italian film glamour, still going strong.', 'Corseted black dresses and an open neckline.'],
    ['Sophia Loren', 'The 1950s original.', 'A nipped waist, soft skirt and winged liner.'],
  ],
  boho: [
    ['Parveen Babi', 'She brought easy 1970s glamour to Hindi films.', 'A maxi dress, flared sleeves and long open hair.', 'India'],
    ['Zeenat Aman', 'Hare Rama Hare Krishna (1971) brought the hippie look to India.', 'Beads, printed kurtas and big tinted glasses.', 'India'],
    ['Gong Hyo-jin', 'Known for relaxed, layered looks on and off screen.', 'A long floral skirt, a loose knit and flat boots.', 'Korea'],
    ['Sienna Miller', 'She led the boho-chic wave of the mid-2000s.', 'Coin belts, tiered skirts and worn-in boots.'],
    ['Kate Moss', 'Her festival looks made it cool.', 'A slip dress, fringed waistcoat and boots.'],
    ['Talitha Getty', 'Her 1960s Marrakech photos started it.', 'A long kaftan or embroidered coat over simple clothes.'],
  ],
  parisian: [
    ['Kalki Koechlin', 'French by family and born in Puducherry.', 'A striped tee, straight jeans and undone hair.', 'India'],
    ['Anushka Sharma', 'Simple, easy and never overdone.', 'A striped tee, straight jeans and white trainers.', 'India'],
    ['Yoon Hye-jin, Hometown Cha-Cha-Cha', 'Shin Min-a’s 2021 city dentist is neat without trying hard.', 'A fine knit, cropped trousers and loafers.', 'Korea'],
    ['Jane Birkin', 'Born in London, but the name everyone mentions.', 'Straight jeans, a white tee and a basket bag.'],
    ['Inès de La Fressange', 'Model and author of a guide to Paris style.', 'A navy blazer, cropped trousers and loafers.'],
    ['Audrey Hepburn', 'Funny Face (1957) is the whole look in one film.', 'Slim black trousers, a boat neck and ballet flats.'],
    ['Jeanne Damas', 'The modern French-girl reference.', 'A small floral dress, a cardigan and red lipstick.'],
  ],
  minimal: [
    ['Tabu', 'Quiet, grown-up style with nothing extra.', 'Solid colours, soft fabric and bare, glowing skin.', 'India'],
    ['Song Hye-kyo', 'Often named for clean, balanced basics.', 'A white shirt, plain trousers and one fine necklace.', 'Korea'],
    ['Tuba Büyüküstün', 'Her red carpet style is known for being minimalist.', 'One plain column dress and hair tied back.', 'Türkiye'],
    ['Carolyn Bessette-Kennedy', 'She defined it in the 1990s.', 'Plain slips, crisp white shirts and no logos.'],
    ['Gwyneth Paltrow', 'Her 1990s looks are still pinned today.', 'Clean columns in one pale tone.'],
    ['Phoebe Philo', 'The designer whose Céline years shaped modern minimalism.', 'Wide trousers, a fine knit and white trainers.'],
    ['Rosie Huntington-Whiteley', 'A wardrobe built on neutrals.', 'Cream on beige, with one good coat.'],
  ],
  tailored: [
    ['Deepika Padukone', 'She likes structured shapes in a single colour.', 'An oversized blazer with matching trousers.', 'India'],
    ['Kriti Sanon', 'Trouser suits are a regular part of her event looks.', 'A matching blazer and trousers in one colour.', 'India'],
    ['Hong Cha-young, Vincenzo', 'Jeon Yeo-been’s 2021 lawyer wins in great suits.', 'A suit in a bold colour with pointed heels.', 'Korea'],
    ['Victoria Beckham', 'Her own label is built on it.', 'Long trousers over heels and a sharp shoulder.'],
    ['Diane Keaton', 'Annie Hall (1977) put waistcoats and ties on women.', 'A waistcoat, loose trousers and a wide belt.'],
    ['Marlene Dietrich', 'She wore suits when few women did.', 'A full suit with a soft white shirt.'],
    ['Cate Blanchett', 'She picks trouser suits even for the red carpet.', 'A matching suit in an unexpected colour.'],
  ],
  dramatic: [
    ['Sonam Kapoor', 'She turned Indian red carpets into fashion moments.', 'A cape, a dramatic sleeve or a giant skirt.', 'India'],
    ['Priyanka Chopra Jonas', 'Her long-train trench at the 2017 Met Gala is still talked about.', 'One oversized statement piece.', 'India'],
    ['Ko Moon-young, It’s Okay to Not Be Okay', 'Seo Ye-ji’s 2020 role dresses like a dark fairy tale.', 'Big sleeves, a tiny waist and a statement hat or bow.', 'Korea'],
    ['Grace Jones', 'She set the standard in the 1980s.', 'Hoods, big shoulders and bare, clean colour.'],
    ['Zendaya', 'Today’s example: every red carpet has a theme.', 'One sculpted piece and nothing competing.'],
    ['Morticia Addams', 'The most famous black dress on television.', 'Floor-length black with long, narrow sleeves.'],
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
// Letter size, UK size, and the biggest bust, waist and hip (cm) it usually takes. Shops differ, so this is a starting point.
const CHART = [['XS', '6', 81, 65, 89], ['S', '8-10', 88, 72, 96], ['M', '12', 96, 81, 103], ['L', '14-16', 104, 89, 112], ['XL', '18', 112, 97, 120], ['2XL', '20', 120, 105, 128], ['3XL', '22-24', 128, 113, 136], ['4XL', '26', 136, 121, 144], ['5XL', '28', 144, 129, 152], ['6XL', '30', 999, 999, 999]];
const shift = (uk, n) => uk.replace(/\d+/g, x => +x + n);
export const SIZES = CHART.map(([id, uk]) => [id, `UK ${uk}, EU ${shift(uk, 28)}, Italy ${shift(uk, 32)}, US ${shift(uk, -4)}`]);
const step = (...pairs) => CHART.find(r => pairs.every(([cm, col]) => cm <= r[col]))[0], order = SIZES.map(s => s[0]);
// A fuller bust with a small waist is two different sizes. A dress has to fit the bigger of them.
export const sizesFrom = ({ bust, waist, hip }) => ({ sizeTop: step([bust, 2]), sizeBottom: step([waist, 3], [hip, 4]) });
export const sizeFor = (kind, { sizeTop = '', sizeBottom = '' }) => kind === 'top' ? sizeTop : kind === 'bottom' ? sizeBottom : kind === 'dress' ? [sizeTop, sizeBottom].sort((a, b) => order.indexOf(b) - order.indexOf(a))[0] : '';
export const isPlus = size => order.indexOf(size) >= 5;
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
export const heightFrom = cm => cm < 163 ? 'petite' : cm > 173 ? 'tall' : 'average';
