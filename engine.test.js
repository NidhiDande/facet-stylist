import test from 'node:test';
import assert from 'node:assert/strict';
import { position, rankStyles, reasons, toTraits, buildLooks, allowed, clash, productFit } from './engine.js';
import { STYLES, ICONS, OCCASIONS, TRAITS, LIMITS, SHAPES, HEIGHTS, shapeFrom } from './data.js';
import { PIECES, FRESH, IDEAS } from './pieces.js';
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
test('every theme, place and combination of limits gives three full looks and never breaks a limit', () => {
  const ids = LIMITS.map(l => l[0]);
  for (const s of STYLES) for (const [place] of OCCASIONS) for (let depth = 0; depth < 4; depth++) for (let m = 0; m < 32; m++) for (const { id: shape } of SHAPES) for (const [height] of HEIGHTS) for (const bodies of [[], ['bust', 'tummy']]) {
    const prefs = { depth, limits: ids.filter((_, i) => m >> i & 1), bodies, shape, height, hidden: [] };
    const looks = buildLooks({ theme: s.id, place, traits: soft, prefs });
    const where = `${s.id} ${place} depth ${depth} limits ${prefs.limits}`;
    assert.equal(looks.length, 3, where);
    for (const look of looks) {
      assert.ok(look.every(p => allowed(p, prefs)), where);
      assert.ok(look.some(p => p.kind === 'shoe') && look.some(p => p.kind === 'bag'), where);
    }
    const clothes = looks.flat().filter(p => !['shoe', 'bag'].includes(p.kind));
    assert.equal(new Set(clothes).size, clothes.length, where);
  }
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
  assert.deepEqual([t(98, 70, 100), t(86, 68, 102), t(104, 98, 104), t(88, 74, 90), t(102, 78, 90)], ['hourglass', 'pear', 'apple', 'rectangle', 'inverted']);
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
test('data is complete', () => {
  const ids = STYLES.map(s => s.id);
  for (const p of PIECES) {
    assert.ok(p.styles.every(s => ids.includes(s)), p.name);
    if (['top', 'dress'].includes(p.kind)) assert.ok(p.why && p.neck, p.name);
  }
  assert.equal(new Set(IDEAS.map(p => p.name)).size, IDEAS.length);
  for (const mood of ['trend', 'offbeat']) for (const kind of ['top', 'dress', 'bottom', 'shoe', 'bag']) assert.ok(FRESH.some(p => p.mood === mood && p.kind === kind && p.styles.every(s => ids.includes(s)) && new RegExp(p.must)), mood + kind);
  for (const i of ICONS) assert.ok(ids.includes(i.style), i.name);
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
  assert.ok(fits(['Large (L)', 'Medium (M)'], 'mid') && fits(['38'], 'plus') && fits(['2XL'], 'plus') && !fits(['Small (S)'], 'mid') && !fits(['XL'], 'plus'));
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
