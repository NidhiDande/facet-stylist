import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colourOf } from './check.js';
import { chooseLook, conflict, pair, together, whyTogether } from './match.js';
import { family, readColour } from './see.js';
const P = (kind, title, colour = '', facts = {}) => ({ kind, title, facts: { colour, cuts: [], ...facts } });
test('one print per look, and shoes and bag agree', () => {
  const top = P('top', 'Floral puff sleeve blouse', 'yellow'), plain = P('bottom', 'A-line skirt', 'white'), busy = P('bottom', 'Paisley printed skirt', 'green');
  const tan = P('shoe', 'Ballet flats', 'brown'), black = P('shoe', 'Loafers', 'black'), leopard = P('bag', 'Leopard sling bag', 'brown'), brown = P('bag', 'Shoulder bag', 'brown');
  const look = chooseLook([[top], [busy, plain], [black, tan], [leopard, brown]], () => 0);
  assert.deepEqual(look.slice(1), [plain, tan, brown]);
  assert.match(whyTogether(look), /pattern is on the top.*shoes and bag match/);
});
test('seasons and metals do not mix', () => {
  assert.ok(pair(P('top', 'Satin cami top', 'black', { sleeve: 'none' }), P('shoe', 'Ankle boots', 'black', { type: 'boot' })) > pair(P('top', 'Satin cami top', 'black', { sleeve: 'none' }), P('shoe', 'Slingback heels', 'black')));
  assert.ok(pair(P('shoe', 'Golden juttis'), P('bag', 'Silver potli'), true) > pair(P('shoe', 'Golden juttis'), P('bag', 'Gold potli'), true) + 2);
});
test('the first colour named is the main one', () => {
  assert.equal(colourOf('Teal Satin Clutch Bag With Rose Flower Detail'), 'teal');
  assert.equal(colourOf('Satin dress'), '');
});
test('a matching bag does not excuse boots with a summer top, and a blouse suits its saree', () => {
  const top = P('top', 'Satin cami top', 'black', { sleeve: 'none' }), boots = P('shoe', 'Ankle boots', 'black', { type: 'boot' });
  assert.ok(conflict([top, boots, P('bag', 'Bag', 'black')], 1) > 1.2);
  const saree = P('dress', 'Bandhani silk saree', 'yellow'), teal = P('top', 'Halter blouse', 'teal', { type: 'blouse' }), gold = P('top', 'Gold blouse', 'beige', { type: 'blouse' });
  assert.deepEqual(chooseLook([[saree], [teal, gold]], () => 0, true), [saree, gold]);
});
test('a piece that suits her badly is not chosen only for its colour, and gaps stay gaps', () => {
  const good = P('dress', 'Midi dress', 'red'), bad = P('dress', 'Dress', 'black');
  assert.deepEqual(chooseLook([[good, bad], [], [P('bag', 'Bag', 'black')]], p => p === bad ? 9 : 0).slice(0, 2), [good, null]);
  assert.ok(together([P('top', 'a', 'red'), P('bottom', 'b', 'green'), P('bag', 'c', 'yellow')]) > 5);
});
test('the colour comes from the piece, not the backdrop', () => {
  const w = 48, h = 48, d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set(x > 12 && x < 36 && y > 14 && y < 40 ? [20, 90, 50, 255] : [235, 230, 225, 255], (y * w + x) * 4);
  assert.deepEqual(readColour(d, w, h, 'bag'), { colour: 'green', sure: 1 });
  assert.equal(readColour(new Uint8ClampedArray(w * h * 4).fill(240), w, h, 'bag').colour, '');
  assert.deepEqual([[10, 0, 0], [95, 0, 2], [20, 5, -25]].map(family), ['black', 'white', 'navy']);
});
test('her face goes back in the right place, and a new room means a new person', async () => {
  const { align, samePerson, roomGap } = await import('./onme.js');
  const m = align([[10, 10], [20, 10]], [[100, 50], [120, 50]]);
  assert.deepEqual([m.p * 15 + m.e, m.p * 10 + m.f, m.size], [110, 50, 2]);
  const face = (x, y, s) => ({ eyes: [[x - s / 4, y], [x + s / 4, y]], top: y - s / 2, chin: y + s / 2 });
  assert.ok(samePerson({ height: 500 }, face(100, 60, 50), { height: 1000 }, face(204, 125, 104)));
  assert.ok(!samePerson({ height: 500 }, face(100, 60, 50), { height: 1000 }, face(400, 125, 104)));
  const room = v => new Uint8ClampedArray(36 * 48 * 4).fill(v);
  assert.ok(roomGap(room(200), room(190), 36, 48) < 30 && roomGap(room(200), room(140), 36, 48) > 30);
});
