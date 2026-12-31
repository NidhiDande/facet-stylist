// The wardrobe. A retailer's catalogue would replace this file, tagged the same way.
// name | kind | styles | places | neck | depth 0-3 | sleeve | tags | flatters | drawing detail | why it works
// places: c college, f cafe, w work, d date, p party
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
  ...parse(rows).map(([name, kind, styles, places, neck, depth, sleeve, tags, flatters, detail, why]) => ({
    name, kind, styles: words(styles), places, neck, depth: +depth, sleeve, flatters: words(flatters), detail: [...words(detail), ...(LOOSE.includes(name) ? ['loose'] : [])], why,
    tags: [...words(tags), ...(['none', 'strap'].includes(sleeve) ? ['sleeveless'] : []), ...(sleeve === 'balloon' ? ['balloon'] : [])],
  })),
  ...parse(accessories).map(([name, kind, styles, places, draw]) => ({ name, kind, styles: words(styles), places, detail: [draw], depth: 0, tags: [], flatters: [], why: '' })),
];

// Extra ideas for "In trend" and "Offbeat" in the shop section. Refresh the trend rows every season (these are autumn/winter 2026).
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
Woven handbag|offbeat|bag|minimal oldmoney romantic||0||bag|woven\\|weave\\|braid|`;
export const FRESH = fresh.trim().split('\n').map(r => r.split(/(?<!\\)\|/).map(x => x.replaceAll('\\|', '|'))).map(([name, mood, kind, styles, neck, depth, sleeve, detail, must, tags]) => ({
  name, mood, kind, styles: words(styles), places: 'cfwdp', neck, depth: +depth, sleeve, detail: words(detail), must, tags: words(tags || ''), flatters: [],
}));
export const IDEAS = [...PIECES, ...FRESH];
