// The wardrobe. A retailer's catalogue would replace this file, tagged the same way.
// name | kind | styles | places | neck | depth 0-3 | sleeve | tags | flatters | drawing detail | why it works
// places: c college, f cafe, w work, d date, p party
import { BASICS } from './basics.js';
import { KURTIS } from './kurtis.js';
import { SIGNATURES } from './signatures.js';
const rows = `
Square-neck ribbed knit, elbow sleeves|top|uptown y2k oldmoney|cfwd|square|1|elbow||bust petite|rib|The square neck frames your collarbones and stops well above the bust
Bow-neck silk blouse|top|uptown coquette|cwd|crew|0|long||tummy tall|bow|The soft bow draws eyes up to your face
Peter Pan collar blouse with princess seams|top|uptown coquette parisian|cfw|crew|0|elbow||bust petite|peterpan seams|Princess seams shape it so buttons lie flat
Tweed jacket, worn buttoned|top|uptown oldmoney parisian|cfwdp|crew|0|long||bust tummy|tweed buttons|Structure holds its own shape instead of clinging
Argyle knit with collar|top|uptown y2k|cf|collar|0|long||tall|argyle|Thick knit skims, and the collar keeps it neat
Soft V-neck cashmere sweater|top|oldmoney minimal|cfwd|softv|1|long||bust petite|rib|A shallow V lengthens the neck without showing cleavage
Boat-neck fine knit|top|oldmoney parisian uptown|cfwd|boat|0|elbow||hips|plain|A wide, high neckline shows shoulders and nothing else
Silk shirt with hidden placket|top|oldmoney tailored minimal|wdp|collar|0|long||bust tall|placket|A hidden button band means no gaping
Fitted knit polo, short sleeves|top|y2k oldmoney|cf|collar|0|short||petite bust|buttons|The Y2K baby polo, cut to a proper length
Wrap-front jersey top, three-quarter sleeves|top|y2k romantic|cfwd|softv|1|elbow||bust tummy|wrap|The tie adjusts to you, and the crossover sits high
Sweetheart knit with cap sleeves|top|y2k coquette romantic|fd|sweet|2|short||bust|seams|Wide shoulders hide a real bra strap
Mesh-sleeve fitted top, fully lined|top|y2k dramatic|fdp|crew|0|long||tummy|ruche|Sheer at the arms only, with ruching through the middle
Ruched square-neck top, short sleeves|top|y2k coquette|cfd|square|1|short||bust tummy|ruche|Ruching moves with curves instead of pulling across them
Pointelle cardigan, worn buttoned|top|coquette uptown|cfd|crew|0|long||petite|buttons|Light, sweet and fully covered
Lace-collar cotton blouse|top|coquette boho|cfw|crew|0|elbow||tummy|peterpan|All the prettiness sits at the collar
Draped cowl satin top, elbow sleeves|top|romantic oldmoney|dp|softv|1|elbow||bust tummy|drape|The drape falls from the shoulder, not the bust
Embroidered tunic blouse|top|boho romantic|cfw|softv|1|elbow||tummy hips|embroider|Loose, with a tie to bring the waist back
Suede-look overshirt|top|boho|cfw|collar|0|long||tall|buttons|A relaxed layer that still has a shape
Striped Breton top|top|parisian minimal|cf|boat|0|long||tall|stripe|A crisp classic with nothing to adjust
Heavy cotton tee, neat crew neck|top|minimal parisian|cf|crew|0|short||petite|plain|Thick cotton hangs clean and never shows through
Fine merino crew|top|minimal tailored|cfwd|crew|0|long||bust|seams|Fully-fashioned shaping gives room without bulk
Double-breasted blazer, worn closed|top|tailored oldmoney|wdp|softv|1|long||bust tall|lapel buttons|Darts and lapels build a waist
Fitted waistcoat over a shirt|top|tailored parisian|cfwd|collar|0|long||tall|waistcoat|The waistcoat trend with real coverage
Poplin shirt with bust darts|top|tailored minimal|cfw|collar|0|long||bust|placket seams|Darts let you buy your size, not two sizes up
Sculpted-shoulder top|top|dramatic tailored|wdp|crew|0|long||hips|seams|The drama is all in the shoulder
Fitted leather-look jacket, zipped|top|dramatic y2k|cfd|collar|0|long||tall|zip|A sharp shell that needs nothing under it
Satin tuxedo jacket, worn closed|top|dramatic tailored parisian|dp|softv|1|long||bust|lapel buttons|Evening polish with sleeves included
Balloon-sleeve blouse|top|coquette romantic boho|cfd|square|1|balloon|||plain|Volume at the arm, neat at the waist
Ribbed tank|top|y2k minimal|cf|scoop|2|none|nobust||rib|A simple summer layer
Lace-trim cami|top|coquette y2k|fd|sweet|2|strap|nobust||lace|Light and delicate
Cropped baby tee|top|y2k|cf|crew|0|short|crop|petite|plain|The original 2000s shape
Cropped knit cardigan|top|coquette y2k|cf|softv|1|long|crop|petite|buttons|Best with a very high waist
Sequin top with sleeves|top|dramatic y2k|dp|crew|0|elbow|loud||sparkle|For when you do want all the attention
Sleeveless high-neck knit top|top|minimal oldmoney tailored uptown parisian|cfwd|crew|0|none||bust petite|rib|Covered at the neck, bare at the arm
Sleeveless peplum top|top|uptown coquette romantic y2k|cfwd|square|1|none||bust tummy|seams|The flare starts at the waist
Sleeveless wrap blouse|top|romantic boho dramatic tailored|cfwd|softv|1|none||bust tummy|wrap|The tie adjusts to you
Puff-sleeve square-neck blouse|top|coquette uptown romantic y2k|cfwd|square|1|balloon||petite|seams|Volume at the arm makes the waist look smaller
Bishop-sleeve shirt|top|tailored parisian minimal oldmoney|cfwd|collar|0|balloon||tall|placket|Soft sleeves, sharp collar
Balloon-sleeve satin top|top|dramatic romantic boho|fwd|crew|0|balloon|||drape|Quiet front, loud sleeves
Fitted crop top with sleeves|top|y2k coquette dramatic romantic|cfd|square|1|short|crop|petite|seams|Meets a high waistband
Cropped shirt|top|parisian minimal tailored uptown|cfw|collar|0|long|crop|petite|buttons|A crisp shirt cut to the waist
Cropped tweed jacket|top|uptown oldmoney tailored|cfwd|crew|0|long|crop|petite|tweed buttons|A neat, short jacket for high waists
Scoop-neck fitted top with sleeves|top|minimal y2k parisian boho|cfd|scoop|2|long||bust|plain|An open neck with covered arms
Sweetheart-neck blouse with sleeves|top|uptown coquette romantic oldmoney|fwd|sweet|2|short||bust|seams|A curved neckline with real support
Deep V-neck wrap top with sleeves|top|dramatic romantic tailored boho|fd|plunge|3|long||tummy|wrap|A deliberate, deep neckline
Metallic knit top|top|dramatic y2k tailored|fd|crew|0|long|loud||rib|Shine for the evening
Plunge satin blouse|top|romantic dramatic|dp|plunge|3|long|nobust||drape|A deliberate, deep neckline
Pleated midi skirt|bottom|uptown oldmoney coquette|cfwdp||0|||hips tall|midi pleat|
A-line wool skirt, knee length|bottom|uptown parisian|cfw||0|||hips petite|knee|
Checked mini skirt|bottom|uptown y2k|cf||0||short|petite|mini check|
Straight dark jeans, high waist|bottom|oldmoney minimal tailored y2k|cfd||0|||tummy tall|straight denim|
Pleated wide-leg trousers|bottom|oldmoney tailored minimal|cfwdp||0|||hips tall|wide|
Low-flare jeans, mid rise|bottom|y2k boho|cfd||0|||hips tall|flare denim|
Satin slip skirt, midi|bottom|y2k romantic minimal dramatic|cfdp||0|||tall petite|column|
Denim midi skirt|bottom|y2k boho coquette|cf||0|||tummy|knee denim|
Tiered cotton midi skirt|bottom|coquette boho|cfd||0|||hips tummy|midi tier|
Bias-cut velvet skirt|bottom|romantic dramatic oldmoney|dp||0|||hips|midi|
Printed maxi skirt|bottom|boho romantic|cfwd||0|||hips tall|maxi tier|
Cropped cigarette trousers|bottom|parisian uptown tailored|cfwdp||0|||petite|slim|
Column skirt, midi|bottom|minimal tailored dramatic|wdp||0|||tall|column|
Pressed straight trousers|bottom|tailored parisian minimal|cfwdp||0|||bust tummy|straight|
Floor-skimming satin trousers|bottom|dramatic romantic|dp||0|||hips tall|wide|
Tweed mini skirt|bottom|oldmoney uptown parisian|cfwd||0||short|petite|mini tweed|
Denim mini skirt|bottom|boho minimal y2k|cfd||0||short|petite|mini denim|
Leather-look mini skirt|bottom|dramatic tailored romantic|fd||0||short|petite|mini|
Metallic pleated skirt|bottom|dramatic y2k romantic|fd||0||loud||midi pleat|
Pleated mini skirt|bottom|coquette y2k|cfd||0||short|petite|mini pleat|
Collared knit dress, knee length|dress|uptown oldmoney parisian|cfw|collar|0|long||tall|knee buttons|One piece, no layering, no adjusting
Fit-and-flare dress with square neck|dress|uptown coquette y2k|cfdp|square|1|elbow||bust hips|knee seams|Seams follow the bust, then the skirt swings clear of the hips
Boat-neck satin midi with sash|dress|uptown oldmoney|dp|boat|0|elbow||hips petite|midi bow2|Old Hollywood shape with covered shoulders
Belted shirt dress|dress|oldmoney tailored minimal|cfwd|collar|0|long||bust tummy|midi placket belt|The belt makes the waist, the placket stays shut
Long-sleeve crepe column gown|dress|oldmoney minimal tailored|p|boat|0|long||tall|columnlong|Formal, covered and completely calm
Ruched jersey midi, three-quarter sleeves|dress|y2k romantic|cfdp|square|1|elbow||bust tummy|column ruche|Ruching gives a Y2K body dress room to move
Tea dress with small collar|dress|coquette boho|cfwd|softv|1|elbow||bust tummy|midi buttons|Cut to skim, with a shallow V
Lace midi with full lining|dress|coquette uptown romantic|dp|crew|0|long||petite|midi lace|Lace over lining, so nothing shows through
True wrap dress|dress|romantic boho oldmoney|wd|softv|1|elbow||bust tummy hips|midi wrap|Ties to your shape. Add a hidden snap at the crossover
Draped velvet gown with sleeves|dress|romantic dramatic|p|softv|1|long||bust hips|gown drape|Rich fabric does the work, not skin
Embroidered maxi dress|dress|boho|cfwdp|softv|1|elbow||tummy tall|maxi embroider tier|Room everywhere, with a drawn-in waist
Mod shift dress with collar|dress|parisian minimal|cfw|crew|0|elbow||tummy|knee peterpan|Neat and easy, ending at the knee
Fine-knit crew midi dress|dress|minimal parisian|cfwd|crew|0|long||tall|column rib|A plain knit column with a soft hand
Blazer-cut midi dress|dress|tailored dramatic|wdp|softv|1|long||bust|column lapel buttons|All the authority of a suit in one piece
One-line caped gown|dress|dramatic minimal|p|boat|0|cape||tummy tall|columnlong|A cape instead of bare arms
Draped high-neck jersey midi|dress|dramatic|d|crew|0|long||tummy|column drape|Bold shape, full coverage
Satin slip dress|dress|minimal coquette romantic|dp|sweet|2|strap|nobust||midi lace|Lovely over a fine knit too
Sleeveless fit-and-flare midi dress|dress|uptown coquette oldmoney romantic|cfwd|square|1|none||bust hips|midi seams|Shaped to the waist, then swings clear
Sleeveless belted shirt dress|dress|tailored minimal parisian boho|cfwd|collar|0|none||bust tummy|midi belt|The belt makes the waist
Balloon-sleeve midi dress|dress|romantic boho coquette dramatic|cfwd|softv|1|balloon||tummy|midi seams|Drama in the sleeve, calm everywhere else
Puff-sleeve collared midi dress|dress|uptown parisian minimal tailored|cfwd|collar|0|balloon|||midi buttons|Neat collar, soft sleeve
Long-sleeve mini dress|dress|uptown parisian y2k dramatic|cfd|crew|0|long|short|petite|mini seams|Covered on top, short below
Mini shirt dress|dress|minimal tailored boho oldmoney|cfw|collar|0|long|short|petite|mini belt|An easy shirt shape
Sweetheart midi dress with sleeves|dress|romantic coquette uptown y2k|fd|sweet|2|short||bust|midi seams|A curved neckline with cover at the arm
Deep V-neck wrap dress|dress|dramatic tailored boho|fd|plunge|3|long||tummy|midi wrap|Deep neckline, tied waist
Corset mini dress|dress|y2k coquette|dp|sweet|2|strap|short nobust|petite|mini seams|Party shape, short hem
Sequin gown|dress|dramatic|p|scoop|2|none|loud||columnlong sparkle|Full shine`;
const accessories = `
Mary Janes with a low block heel|shoe|uptown coquette y2k|cfwdp|maryjane
Leather loafers|shoe|oldmoney tailored parisian uptown|cfw|loafer
Ballet flats|shoe|parisian coquette minimal|cfwdp|ballet
Slim retro sneakers|shoe|y2k minimal|cf|sneaker
Kitten slingbacks|shoe|oldmoney uptown romantic y2k minimal parisian|wdp|heel
Pointed heels|shoe|tailored dramatic|wdp|heel
Suede ankle boots|shoe|boho romantic|cfwd|boot
Pointed ankle boots|shoe|dramatic tailored|cfwd|boot
Embellished flat sandals|shoe|boho romantic|cfdp|sandal
Structured top-handle bag|bag|uptown oldmoney tailored coquette|cfwdp|bag
Small shoulder bag|bag|y2k parisian minimal romantic dramatic|cfwdp|bag
Soft woven tote|bag|boho minimal|cfw|bag
Satin clutch|bag|romantic dramatic boho oldmoney|dp|bag`;
// Cut away from the body all over. Petite and hourglass wearers see these last.
const LOOSE = ['Embroidered tunic blouse', 'Suede-look overshirt', 'Heavy cotton tee, neat crew neck', 'Balloon-sleeve blouse', 'Tiered cotton midi skirt', 'Printed maxi skirt', 'Embroidered maxi dress', 'Mod shift dress with collar', 'One-line caped gown', 'Floor-skimming satin trousers'];
const words = s => s.split(' ').filter(Boolean);
const parse = t => t.trim().split('\n').map(r => r.split('|'));
export const PIECES = [
  ...SIGNATURES,
  ...parse(rows).map(([name, kind, styles, places, neck, depth, sleeve, tags, flatters, detail, why]) => ({
    name, kind, styles: words(styles), places, neck, depth: +depth, sleeve, flatters: words(flatters), detail: [...words(detail), ...(LOOSE.includes(name) ? ['loose'] : [])], why,
    tags: [...words(tags), ...(['none', 'strap'].includes(sleeve) ? ['sleeveless'] : []), ...(sleeve === 'balloon' ? ['balloon'] : [])],
  })),
  ...parse(accessories).map(([name, kind, styles, places, draw]) => ({ name, kind, styles: words(styles), places, detail: [draw], depth: 0, tags: [], flatters: [], why: '' })),
];

// Extra ideas for the shop section, and all wedding and party looks ("party" is western, "festive" is Indian). Refresh the trend rows every season (these are autumn/winter 2026).
// name | mood | kind | styles | neck | depth | sleeve | drawing detail | word the shop must use | tags
const fresh = `
Checked shirt|trend|top|uptown parisian tailored|collar|0|long|buttons|check|
Velvet top with sleeves|trend|top|romantic dramatic oldmoney|crew|0|long|drape|velvet|
Lace top with sleeves|trend|top|coquette romantic|crew|0|long|lace|lace|
Butter yellow top|trend|top|minimal coquette y2k|crew|0|short|plain|yellow|
Checked midi dress|trend|dress|uptown parisian tailored|collar|0|long|midi|check|
Velvet midi dress|trend|dress|romantic dramatic oldmoney|crew|0|long|midi|velvet|
Lace midi dress with sleeves|trend|dress|coquette romantic|crew|0|long|midi lace|lace|
Olive green midi dress|trend|dress|minimal boho oldmoney|collar|0|elbow|midi|olive|
Checked midi skirt|trend|bottom|uptown parisian tailored||0||midi|check|
Barrel leg jeans|trend|bottom|y2k minimal boho||0||wide denim|barrel\\|balloon|
Satin midi skirt|trend|bottom|romantic minimal oldmoney||0||midi|satin|
Burgundy trousers|trend|bottom|tailored dramatic oldmoney||0||straight|burgundy\\|maroon\\|wine\\|plum|
Velvet ballet flats|trend|shoe|coquette parisian romantic||0||ballet|velvet\\|suede|
Burgundy loafers|trend|shoe|uptown tailored oldmoney||0||loafer|burgundy\\|maroon\\|wine\\|brown|
Suede sneakers|trend|shoe|y2k minimal boho||0||sneaker|suede|
Slouchy suede bag|trend|bag|boho minimal y2k||0||bag|suede\\|slouch|
Burgundy shoulder bag|trend|bag|uptown oldmoney dramatic||0||bag|burgundy\\|maroon\\|wine\\|cherry|
Chikankari embroidered top|offbeat|top|romantic boho coquette|crew|0|elbow|embroider|chikan\\|embroider|
Block print shirt|offbeat|top|boho oldmoney minimal|collar|0|elbow|buttons|block\\|print|
Asymmetric hem top|offbeat|top|dramatic minimal tailored|crew|0|long|drape|ass?ymm?etr|
Crochet top with sleeves|offbeat|top|boho y2k coquette|crew|0|short|lace|crochet|
Patchwork midi dress|offbeat|dress|boho parisian|crew|0|elbow|midi|patch|
Block print midi dress|offbeat|dress|boho oldmoney romantic|collar|0|elbow|midi|block\\|print|
Asymmetric midi dress|offbeat|dress|dramatic minimal tailored|crew|0|long|midi|ass?ymm?etr|
Ikat midi dress|offbeat|dress|boho dramatic uptown|collar|0|elbow|midi|ikat|
Handloom cotton midi dress|offbeat|dress|boho minimal oldmoney|collar|0|elbow|midi|hand ?loom\\|hand ?spun\\|hand ?woven|
Indigo print midi dress|offbeat|dress|boho parisian romantic|crew|0|elbow|midi|indigo\\|dabu|
Patchwork wide-leg jeans|offbeat|bottom|y2k boho parisian||0||wide denim|patch\\|panel\\|contrast|
Embroidered midi skirt|offbeat|bottom|coquette boho romantic||0||midi|embroider|
Asymmetric midi skirt|offbeat|bottom|dramatic minimal tailored||0||midi|ass?ymm?etr|
Printed wide-leg trousers|offbeat|bottom|boho dramatic oldmoney||0||wide|print|
Embroidered ballet flats|offbeat|shoe|coquette boho romantic||0||ballet|embroider\\|floral|
Colour-block sneakers|offbeat|shoe|y2k parisian minimal||0||sneaker|colou?r\\|panel\\|contrast|
Printed tote bag|offbeat|bag|boho parisian||0||bag|print|
Woven handbag|offbeat|bag|minimal oldmoney romantic||0||bag|woven\\|weave\\|braid|
Satin gown with sleeves|party|dress|romantic oldmoney dramatic|softv|1|long|midi drape|satin\\|silk|
Velvet evening dress with sleeves|party|dress|uptown romantic dramatic|crew|0|long|midi seams|velvet|
Lace evening dress with sleeves|party|dress|coquette uptown parisian|crew|0|long|midi lace|lace|
Embroidered party gown with sleeves|party|dress|boho coquette romantic|crew|0|elbow|midi embroider|embroider|
Pleated evening maxi dress with sleeves|party|dress|oldmoney minimal parisian|crew|0|long|midi pleat|pleat|
Elegant evening gown with long sleeves|party|dress|tailored minimal dramatic oldmoney|boat|0|long|midi|gown\\|evening\\|party|
Georgette party maxi dress with sleeves|party|dress|boho y2k romantic|softv|1|elbow|midi wrap|georgette\\|chiffon|
Satin wrap party dress with sleeves|party|dress|y2k tailored minimal|softv|1|elbow|midi wrap|satin\\|silk|
Sleeveless satin evening gown|party|dress|minimal oldmoney dramatic|softv|1|none|midi drape|satin\\|silk|sleeveless
Corset evening gown|party|dress|coquette romantic uptown y2k|sweet|2|strap|midi seams|corset|sleeveless
Balloon-sleeve party dress|party|dress|boho parisian coquette|crew|0|balloon|midi|party\\|evening\\|satin\\|organza|balloon
Sequin party dress|party|dress|dramatic y2k tailored|crew|0|long|midi sparkle|sequin|loud
Short party dress with sleeves|party|dress|y2k uptown parisian|crew|0|long|mini|party\\|evening\\|satin\\|velvet|short
Embellished evening blouse|party|top|uptown coquette dramatic|crew|0|long|buttons|embellish\\|pearl\\|embroider\\|stone|
Satin evening shirt|party|top|minimal tailored oldmoney|collar|0|long|placket|satin\\|silk|
Draped party top with sleeves|party|top|romantic y2k boho parisian|softv|1|long|drape|drape\\|cowl\\|satin|
Satin maxi skirt|party|bottom|romantic coquette minimal||0||midi|satin\\|silk|
Velvet trousers|party|bottom|tailored dramatic oldmoney||0||wide|velvet|
Embellished block heels|party|shoe|uptown coquette romantic y2k||0||heel|heel|
Satin pointed heels|party|shoe|tailored dramatic minimal oldmoney||0||heel|heel\\|pump\\|stiletto|
Evening heeled sandals|party|shoe|boho parisian romantic dramatic||0||sandal|heel|
Embellished evening clutch|party|bag|dramatic uptown romantic y2k||0||bag|clutch\\|evening\\|party|
Pearl clutch bag|party|bag|coquette parisian uptown||0||bag|pearl|
Satin evening bag|party|bag|minimal tailored oldmoney boho||0||bag|satin\\|velvet\\|evening\\|clutch|
Anarkali suit set with dupatta|festive|dress|uptown romantic coquette|crew|0|elbow|ethnic seams|anarkali|
Embroidered sharara set with dupatta|festive|dress|coquette boho y2k|crew|0|elbow|ethnic|sharara\\|gharara|
Embroidered straight kurta set with dupatta|festive|dress|parisian minimal tailored|crew|0|elbow|ethnic|embroider|
Silk kurta set with dupatta|festive|dress|oldmoney minimal uptown|crew|0|elbow|ethnic|silk|
Velvet kurta set festive|festive|dress|dramatic romantic oldmoney|crew|0|long|ethnic|velvet|
Indo-western jacket set festive|festive|dress|tailored dramatic y2k|crew|0|long|ethnic|jacket\\|indo\\|cape\\|shrug|
Banarasi silk saree|festive|dress|oldmoney uptown romantic|crew|0||saree|banarasi\\|silk|
Ready to wear saree|festive|dress|y2k tailored minimal|crew|0||saree|ready\\|pre.?(draped\\|stitched\\|pleated)\\|minute|
Embroidered georgette saree|festive|dress|coquette dramatic boho|crew|0||saree|georgette\\|organza\\|embroider|
Kanjivaram silk saree|festive|dress|uptown oldmoney|crew|0||saree|kan(ji\\|jee)varam\\|silk|
Handloom cotton silk saree|festive|dress|minimal parisian|crew|0||saree|hand ?loom\\|hand ?woven\\|linen\\|chanderi|
Chikankari anarkali set with dupatta|festive|dress|minimal coquette|crew|0|elbow|ethnic seams|chikan|
Linen or tissue saree|festive|dress|minimal oldmoney|crew|0||saree|linen\\|tissue|
Bandhani saree|festive|dress|boho|crew|0||saree|bandha?ni\\|bandhej|
Mirror work lehenga set|festive|dress|boho|crew|0|elbow|ethnic|mirror|
Ajrakh silk saree|festive|dress|boho|crew|0||saree|ajrakh\\|block\\|ikat|
Pastel organza saree|festive|dress|coquette romantic|crew|0||saree|organza|
Pastel floral lehenga set|festive|dress|coquette romantic|crew|0|elbow|ethnic|floral\\|pastel\\|pink|
Sequin saree|festive|dress|dramatic|crew|0||saree|sequin|loud
Embellished velvet lehenga set|festive|dress|dramatic|crew|0|long|ethnic|velvet\\|embellish\\|embroider|
Indo-western dhoti or cape set|festive|dress|tailored y2k|crew|0|elbow|ethnic|dhoti\\|cape\\|indo|
Lehenga choli set with dupatta|festive|dress|romantic coquette uptown y2k dramatic|crew|0|elbow|ethnic|lehenga|crop
Sleeveless anarkali suit set|festive|dress|minimal boho y2k parisian|crew|0|none|ethnic|sleeveless\\|strap|sleeveless
Embroidered juttis|festive|shoe|coquette boho uptown romantic oldmoney||0||jutti|embroider\\|zari\\|hand\\|pearl\\|gold|
Festive kolhapuri sandals|festive|shoe|boho minimal parisian y2k||0||jutti|kolhapuri|
Festive block heels|festive|shoe|dramatic tailored y2k uptown||0||heel|heel|
Embroidered potli bag|festive|bag|coquette boho uptown romantic||0||bag|potli|
Zardozi clutch bag|festive|bag|oldmoney dramatic tailored minimal||0||bag|zardozi\\|zari\\|embroider\\|clutch|`;
export const FRESH = (fresh.trim() + KURTIS + BASICS).split('\n').map(r => r.split(/(?<!\\)\|/).map(x => x.replaceAll('\\|', '|'))).map(([name, mood, kind, styles, neck, depth, sleeve, detail, must, tags]) => ({
  name, mood, kind, styles: words(styles), places: 'cfwdp', neck, depth: +depth, sleeve, detail: words(detail), must, tags: words(tags || ''), flatters: [],
  ...(['kurti', 'coord', 'basics'].includes(mood) && !styles.includes(' ') ? { signature: styles } : {}),
}));
export const IDEAS = [...PIECES, ...FRESH];
