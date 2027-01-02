import test from 'node:test';
import assert from 'node:assert/strict';
import { position, rankStyles, reasons, toTraits, buildLooks, allowed, clash, productFit, faceMatch, bodyMatch, steadyStyle, blend, FACE_SHAPES, faceShape, chooseOutfit, explainProduct, confirms } from './engine.js';
import { STYLES, ICONS, OCCASIONS, TRAITS, LIMITS, coverRules, coverOf, SHAPES, HEIGHTS, shapeFrom } from './data.js';
import { PIECES, FRESH, IDEAS } from './pieces.js';
import { palette, skinFrom, colourFit, DEPTHS, UNDERTONES } from './colour.js';
import { DESI, isDesi, fitsDesi, speaksDesi } from './desi.js';
import { readListing, colourOf, shopColour } from './check.js';
import { speaks } from './signatures.js';
import { GUIDE } from './styleguide.js';
import { CALIBRATION } from './calibration.js';
const all = v => Object.fromEntries(TRAITS.map(t => [t.id, v]));
const soft = { jaw: .1, chin: .15, eyes: .15, brows: .3, lips: .5, length: .2, scale: .25 };
const sharp = { jaw: .9, chin: .85, eyes: .85, brows: .8, lips: .4, length: .6, scale: .5 };

test('soft faces lean coquette, sharp ones tailored, average sits in the middle', () => {
  assert.equal(rankStyles(soft)[0].style.id, 'coquette');
  assert.equal(rankStyles(sharp)[0].style.id, 'tailored');
  const mean = Object.fromEntries(Object.entries(CALIBRATION).map(([k, [m]]) => [k, m]));
  assert.deepEqual(position(toTraits(mean)), { x: .5, y: .5 });
});
test('every theme can be a best match', () => {
  const seen = new Set();
  for (let i = 0; i < 20000; i++) seen.add(rankStyles(Object.fromEntries(TRAITS.map(t => [t.id, Math.random()])))[0].style.id);
  assert.equal(seen.size, STYLES.length);
});
test('petite women are not handed loose shapes, and body shape changes the looks', () => {
  const limits = LIMITS.map(l => l[0]);
  for (const s of STYLES) for (const [place] of OCCASIONS) {
    const looks = buildLooks({ theme: s.id, place, traits: soft, prefs: { depth: 1, limits, bodies: ['bust'], shape: 'hourglass', height: 'petite', hidden: [] } });
    for (const p of looks.flat()) assert.ok(!p.detail.includes('loose'), `${s.id} ${place}: ${p.name}`);
  }
  const get = shape => JSON.stringify(buildLooks({ theme: 'uptown', place: 'c', traits: soft, prefs: { depth: 1, limits, bodies: [], shape, height: 'average', hidden: [] } }));
  assert.notEqual(get('hourglass'), get('inverted'));
});
test('measurements map to shapes', () => {
  const t = (bust, waist, hip) => shapeFrom({ bust, waist, hip });
  assert.deepEqual([t(98, 70, 100), t(86, 68, 102), t(104, 98, 104), t(88, 74, 90), t(102, 78, 90), t(82, 74, 86)], ['hourglass', 'pear', 'apple', 'rectangle', 'inverted', 'rectangle']);
});
test('a hidden piece stays hidden', () => {
  const prefs = { depth: 1, limits: [], bodies: [], shape: 'pear', height: 'average', hidden: [] };
  const ctx = { theme: 'uptown', place: 'c', traits: soft, prefs };
  const first = buildLooks(ctx)[0][0].name;
  prefs.hidden.push(first);
  assert.ok(!buildLooks(ctx).flat().some(p => p.name === first));
});
test('reasons point the right way', () => {
  assert.ok(reasons(soft, STYLES.find(s => s.id === 'coquette')).includes('your rounded jaw'));
  assert.deepEqual(reasons(all(.5), STYLES[0]), []);
});
test('a label needs a word that belongs to the style, not one every shop uses', () => {
  const is = (title, id, text = '') => confirms(speaks(title, text), id);
  for (const t of ['Women’s Graphic Print Black Relaxed Fit T-shirt', 'Women Round Neck Graphic Print T-Shirt', 'Solid Cotton T-Shirt']) assert.ok(!is(t, 'y2k', 'classic denim streetwear graphic'), t);
  for (const t of ['Cherry Baby Tee', 'Ruched Halter Crop Top', 'Low Rise Cargo Pants', 'Lioxa Ruched Waist Tee White']) assert.ok(is(t, 'y2k'), t);
  assert.ok(!is('Classic Cotton T-Shirt', 'oldmoney') && is('Cable Knit Sweater in Cream', 'oldmoney') && is('Breton Striped Top', 'parisian'));
});
test('more than nine looks: every style keeps going, and stays in style', () => {
  for (const s of STYLES) {
    const looks = buildLooks({ theme: s.id, place: 'c', traits: {}, source: 'example', prefs: { depth: 3, limits: [], bodies: [], shape: '', height: '', hidden: [] } }, 60);
    assert.equal(looks.length, 60, s.id);
  }
});
test('data is complete', () => {
  const ids = STYLES.map(s => s.id);
  for (const p of PIECES) {
    assert.ok(p.styles.every(s => ids.includes(s)), p.name);
    if (['top', 'dress'].includes(p.kind)) assert.ok((p.why || p.must) && p.neck, p.name);
  }
  assert.equal(new Set(IDEAS.map(p => p.name)).size, IDEAS.length);
  for (const mood of ['trend', 'offbeat']) for (const kind of ['top', 'dress', 'bottom', 'shoe', 'bag']) assert.ok(FRESH.some(p => p.mood === mood && p.kind === kind && p.styles.every(s => ids.includes(s)) && new RegExp(p.must)), mood + kind);
  for (const s of STYLES) assert.ok(GUIDE[s.id].what && GUIDE[s.id].who, s.id);
  assert.deepEqual(Object.keys(ICONS).sort(), [...ids].sort());
  const names = Object.values(ICONS).flat().map(i => i[0]);
  for (const id of ids) assert.ok(ICONS[id].length >= 5 && ['India', 'Korea'].every(c => ICONS[id].some(i => i[3] === c)), id); assert.equal(new Set(names).size, names.length, 'nobody is an icon of two styles');
});

test('shop checker reads descriptions and errs on the side of hiding', async () => {
  const { readListing, verdict } = await import('./check.js');
  const strict = { depth: 1, limits: LIMITS.map(l => l[0]) };
  const top = PIECES.find(p => p.name.startsWith('Square-neck ribbed')), dress = PIECES.find(p => p.name.startsWith('Fit-and-flare')), skirt = PIECES.find(p => p.name === 'Pleated midi skirt');
  const say = (title, text, p = top, prefs = strict) => verdict(readListing(title, text, p), prefs);
  assert.equal(say('Square Neck Knit Top', '<p>Long sleeves. Pair with a cropped jacket or mini skirt.</p>'), '');
  assert.equal(say('Square Neck Knit Top', 'Soft rib knit.'), 'sleeves not stated');
  assert.equal(say('Knit Top', 'Long sleeves.'), 'neckline not stated');
  assert.equal(say('Plunge V-Neck Top', 'Long sleeves.'), 'neckline too open');
  assert.equal(say('Square Neck Puff Sleeve Top', ''), 'full sleeves');
  assert.equal(say('Square Neck Top', 'Long sleeves, cropped fit.'), 'cropped');
  assert.equal(say('Square Neck Tank Top', ''), 'sleeveless');
  assert.equal(say('Square Neck Dress', 'Short sleeves.', dress), 'length not stated');
  assert.equal(say('Square Neck Mini Dress', 'Short sleeves.', dress), 'too short');
  assert.equal(say('Square Neck Midi Dress', 'Short sleeves.', dress), '');
  assert.equal(say('Pleated Midi Skirt', '', skirt), '');
  assert.equal(say('Girls Pleated Midi Skirt', '', skirt), 'not the right kind of piece');
  assert.equal(say('Boho Sleeve Dress', 'Knee length. V neck. Full sleeves.', dress), 'full sleeves');
  const { fits } = await import('./check.js');
  assert.ok(fits(['Large (L)', 'Medium (M)'], 'L') && fits(['38'], '3XL') && fits(['XXL'], '2XL') && fits(['2X'], '2XL') && fits(['S-XL'], 'M') && fits(['S/M'], 'M') && fits(['S'], ''));
  assert.ok(!fits(['Small (S)'], 'L') && !fits(['XL'], '2XL') && !fits(['S-L'], 'XL') && !fits(['S', 'L'], 'M'));
  const { sizesFrom, sizeFor, isPlus } = await import('./data.js');
  const her = sizesFrom({ bust: 100, waist: 70, hip: 95 });
  assert.deepEqual(her, { sizeTop: 'L', sizeBottom: 'S' }); // fuller bust, small waist
  assert.deepEqual(['top', 'bottom', 'dress', 'shoe'].map(k => sizeFor(k, her)), ['L', 'S', 'L', '']);
  assert.ok(isPlus('2XL') && !isPlus('XL') && !isPlus(''));
  assert.equal(say('Ribbed Tank Top', 'Cropped.', top, { depth: 3, limits: [] }), '');
});

test('party looks are occasion wear, and add-ons show up', () => {
  const base = { depth: 1, bodies: ['bust'], shape: 'hourglass', height: 'petite', hidden: [] }, all5 = LIMITS.map(l => l[0]);
  for (const s of STYLES) {
    for (const [wear, moods] of [['indian', ['festive']], ['western', ['party']], ['both', ['festive', 'party']]]) for (const p of buildLooks({ theme: s.id, place: 'p', wear, traits: soft, prefs: { ...base, limits: all5 } }).flat()) assert.ok(moods.includes(p.mood), p.name);
    for (const [place] of OCCASIONS) for (const add of all5) if (!(add === 'loud' && 'cw'.includes(place))) {
      const looks = buildLooks({ theme: s.id, place, traits: soft, prefs: { ...base, limits: all5.filter(l => l !== add) } }, 6);
      if (add === 'loud' && place === 'f') continue;
      assert.ok(looks.flat().some(p => p.tags.includes(add)), `${s.id} ${place} ${add}`);
    }
  }
});
test('real products are judged on face, body and colour', () => {
  const her = { traits: soft, prefs: { shape: 'hourglass', height: 'petite', bodies: ['bust'] } };
  assert.ok(productFit({ cuts: ['wrap'], neck: 'crew' }, her) < productFit({ cuts: ['loose'], neck: 'collar' }, her));
  assert.ok(clash('red', ['green']) > 1 && clash('black', ['green']) === 0 && clash('burgundy', ['pink', 'white']) < 1);
});

test('styles do not share their clothes, and Indian looks follow the Indian style', () => {
  const prefs = { ...coverRules('modest'), bodies: [], shape: '', height: '', hidden: [] };
  for (const place of ['c', 'f', 'd', 'w', 'p']) for (let round = 0; round < 6; round++) {
    const seen = new Map();
    if (place !== 'p') for (const s of STYLES) for (const look of buildLooks({ theme: s.id, place, round, wear: 'western', traits: soft, prefs })) {
      assert.ok(look[0].styles.includes(s.id), `${s.id} ${place}: ${look[0].name}`);
      assert.ok(!seen.has(look[0].name) || seen.get(look[0].name) === s.id, `${look[0].name} in ${seen.get(look[0].name)} and ${s.id}, ${place}`);
      seen.set(look[0].name, s.id);
    }
    for (const d of DESI) for (const look of buildLooks({ theme: 'uptown', desi: d.id, place, round, wear: 'indian', traits: soft, prefs })) {
      assert.ok(look.every(isDesi), look.map(p => p.name).join());
      assert.ok(fitsDesi(look[0], d.id), `${d.id} ${place}: ${look[0].name}`);
    }
  }
});
test('we only say what the shop confirms', () => {
  const idea = IDEAS.find(p => p.name === 'Collared fit-and-flare dress'), ctx = { traits: soft, prefs: { shape: 'hourglass', height: '', bodies: [] } };
  const print = readListing('Brown Abstract Print Dress', 'Square collar, knee length, elbow sleeves.', idea);
  assert.equal(print.neck, 'square');
  assert.ok(!/collar/.test(explainProduct(print, idea, [idea], ctx).face));
  assert.deepEqual(explainProduct(readListing('Brown Abstract Print Dress', 'Has a collar and a v-neck.', idea), idea, [idea], ctx), { face: '', body: '' });
  const saree = speaksDesi('Banarasi Silk Saree', 'Zari border');
  assert.ok(confirms(saree, 'heritage') && !confirms(saree, 'handloom') && !confirms(speaksDesi('Blue Saree', ''), 'heritage'));
});
test('cool undertones are not handed rust, mustard or orange', () => {
  const cool = { depth: 'medium', under: 'cool' };
  for (const t of ['Rust Kurta', 'Mustard Top', 'Orange Dress', 'Coral Dress']) assert.ok(colourFit(colourOf(t), cool, 'dress') > 2, t);
  assert.equal(shopColour('Wrap Dress', [{ name: 'Color', values: [{ label: 'Burnt Orange' }] }], ''), 'orange');
});
test('an outfit stays inside its budget when the shops allow it', () => {
  const p = n => ({ n }), lists = [[p(3000), p(2000), p(4900)], [p(900), p(2500)], [p(700)]];
  const { pieces, total } = chooseOutfit(lists, x => -x.n, x => x.n, 5000); // always wants the dearest
  assert.ok(total <= 5000 && pieces.length === 3 && pieces[0].n === 3000);
  assert.equal(chooseOutfit(lists, x => -x.n, x => x.n, 0).total, 8100);
});

test('short kurtis, kurta sets and co-ords are told apart', async () => {
  const { readListing } = await import('./check.js');
  const idea = n => IDEAS.find(p => p.name === n), right = (n, title, text = '') => readListing(title, text, idea(n)).right;
  assert.ok(right('Hand block print short kurti', 'Block Printed Short Kurta') && right('Hand block print short kurti', 'Block Print Kurti'));
  for (const no of ['Block Print Kurta', 'Block Print Short Kurti with Farshi Salwar', 'Short Kurta Co-ord Set', 'Knee Length Kurti']) assert.ok(!right('Hand block print short kurti', no), no);
  assert.ok(right('Striped shirt co-ord set', 'Striped Co-Ord Set') && !right('Striped shirt co-ord set', 'Striped Night Suit Co-ord Set') && !right('Striped shirt co-ord set', 'Striped Kurta Set'));
});

test('every skin tone gets a full palette, and photos are averaged', () => {
  for (const [depth] of DEPTHS) for (const [under] of UNDERTONES) assert.ok(palette({ depth, under }).best.length >= 5, depth + under);
  const k = skinFrom([[131, 99, 84], [200, 152, 141]]);
  assert.deepEqual([k.depth, k.apart], ['medium', true]);
  assert.equal(skinFrom([[240, 205, 180]]).depth, 'light');
  assert.equal(skinFrom([[75, 45, 32]]).depth, 'deep');
  assert.ok(colourFit('yellow', { depth: 'tan', under: 'warm' }, 'top') < 0 && colourFit('yellow', null, 'top') === 0);
});
test('a second photo of the same face does not flip the style', () => {
  const a = { jaw: .39, chin: .79, eyes: .48, brows: .45, lips: .72, length: .4, scale: .84 }, b = { jaw: .32, chin: .62, eyes: .44, brows: .5, lips: .64, length: .5, scale: .62 };
  const first = rankStyles(a)[0].style.id;
  assert.equal(steadyStyle(blend([a, b]), first).id, first);
  assert.ok(FACE_SHAPES[faceShape(a)]);
});
test('a mix shows covered and bolder looks side by side, and bold or modest keep their word', () => {
  const base = { bodies: [], shape: 'pear', height: 'average', hidden: [] }, open = l => l.some(p => p.depth > 1 || p.tags.length);
  for (const s of STYLES) for (const place of ['c', 'f', 'd']) for (let round = 0; round < 4; round++) {
    const go = id => buildLooks({ theme: s.id, place, round, wear: 'western', traits: soft, prefs: { ...base, ...coverRules(id) } });
    assert.ok(go('mix').some(open) && go('mix').some(l => !open(l)), `${s.id} ${place} mix`);
    for (const [where] of OCCASIONS) for (const wear of ['western', 'indian', 'both']) {
      const looks = buildLooks({ theme: s.id, place: where, round, wear, traits: soft, prefs: { ...base, ...coverRules('bold') } });
      assert.equal(looks.length, 3, `${s.id} ${where} ${wear}`);
      for (const look of looks) { const main = look[0].detail.includes('saree') ? look[1] : look[0]; assert.ok(main.depth > 1 || main.tags.some(x => ['sleeveless', 'crop', 'short'].includes(x)), `${s.id} ${where} ${wear} bold: ${main.name}`); }
    } assert.ok(!go('modest').some(open), `${s.id} ${place} modest`);
  }
  for (const id of ['modest', 'mix', 'bold']) assert.equal(coverOf(coverRules(id)), id);
});

test('bold needs proof from the title or the sleeve and neck details', () => {
  const kurti = IDEAS.find(p => p.name === 'Sleeveless block print short kurti'), b = (t, d = '') => readListing(t, d, kurti).bare;
  for (const t of ['Pink Sleeveless Short Kurti', 'Halter Neck Kurti', 'Backless Short Kurti', 'Strappy Cotton Kurti']) assert.ok(b(t), t);
  assert.ok(b('Blue Short Kurti', 'Sleeve: Sleeveless'));
  assert.ok(!b('Ajrakh Printed Short Kurta', 'Layer over a sleeveless inner.') && !b('3/4 Sleeve Short Kurti', 'Deep neck'));
});

const mid = { jaw: .5, chin: .5, eyes: .5, brows: .5, lips: .5, length: .55, scale: .5 };
const FACES = { round: { ...mid, length: .3 }, long: { ...mid, length: .8 }, square: { ...mid, jaw: .8 }, heart: { ...mid, chin: .8 }, oval: mid };
test('necklines follow the face shape, and only good matches are claimed', () => {
  const says = (face, neck, source = 'photo') => faceMatch(neck, { traits: FACES[face], source });
  for (const f of Object.keys(FACES)) assert.equal(faceShape(FACES[f]), f);
  for (const [f, yes, no] of [['round', ['softv', 'square'], ['crew', 'boat']], ['long', ['boat', 'square', 'crew'], ['softv', 'plunge']], ['square', ['sweet', 'scoop', 'softv'], ['square', 'boat']], ['heart', ['softv', 'sweet', 'scoop'], ['crew', 'boat']]]) {
    for (const n of yes) assert.ok(says(f, n), `${f} ${n}`);
    for (const n of no) assert.equal(says(f, n), '', `${f} ${n}`);
    const fit = n => productFit({ neck: n, cuts: [] }, { traits: FACES[f], source: 'photo', prefs: { bodies: [] } });
    assert.ok(Math.max(...yes.map(fit)) < Math.min(...no.map(fit)), f);
  }
  assert.equal(says('round', 'softv', 'example'), ''); // no photo, no claim
});
test('cuts follow the body shape, and mixed signals claim nothing', () => {
  const say = (shape, ...cuts) => bodyMatch({ cuts }, { prefs: { shape } });
  assert.match(say('hourglass', 'wrap'), /waist/); assert.match(say('pear', 'midi'), /hips/); assert.match(say('inverted', 'wide'), /shoulders/);
  assert.equal(say('pear', 'midi', 'slim'), ''); assert.equal(say('apple', 'belt'), ''); assert.equal(say('', 'wrap'), '');
  const top = IDEAS.find(p => p.name === 'Collared knit sweater'), cuts = t => readListing(t, '', top).cuts;
  assert.ok(!cuts('Top with flared sleeves').includes('flare') && !cuts('Tie-up neck top').includes('belt') && cuts('Belted wrap top').includes('wrap'));
  let bad = 0, total = 0;
  for (const s of SHAPES) for (const t of STYLES) for (const [place] of OCCASIONS.filter(o => o[0] !== 'p')) {
    const looks = buildLooks({ theme: t.id, place, traits: mid, source: 'example', prefs: { depth: 2, limits: ['loud'], bodies: [], shape: s.id, height: 'average', hidden: [] } });
    bad += looks.flat().filter(p => p.detail.some(d => s.avoid.includes(d))).length; total += looks.flat().length;
  }
  assert.ok(bad / total < .03, `${bad} of ${total} pieces fight her shape`);
});

test('style labels are not fooled by stray words', () => {
  const said = (t, d = '') => speaks(t, d);
  assert.ok(!confirms(said('Linen Shirt', 'Classic linen shirt with an all over tropical print'), 'oldmoney'));
  assert.ok(confirms(said('Classic Linen Shirt', 'Timeless and refined'), 'oldmoney'));
  assert.ok(!confirms(said('Top with butterfly sleeves'), 'y2k') && confirms(said('Y2K baby tee'), 'y2k'));
});
