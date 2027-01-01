import test from 'node:test';
import assert from 'node:assert/strict';
import { bestFeatures } from './features.js';
import { TRAITS } from './data.js';
const flat = v => Object.fromEntries(TRAITS.map(t => [t.id, v]));
test('every face gets three different best features', () => {
  for (const t of TRAITS) for (const v of [0, .2, .5, .8, 1]) for (const smile of [true, false]) {
    const f = bestFeatures({ ...flat(.5), [t.id]: v }, smile);
    assert.equal(new Set(f.map(x => x.name)).size, 3); assert.ok(f.every(x => x.why && x.tip));
  }
});
test('they follow the photo: what stands out is named, a smile only if she smiled, harmony only if balanced', () => {
  const names = (t, s) => bestFeatures({ ...flat(.5), ...t }, s).map(x => x.name).join();
  assert.match(names({ eyes: .05 }), /round eyes/); assert.match(names({ eyes: .95 }), /almond eyes/); assert.match(names({ lips: 1 }), /full lips/);
  assert.match(names({}, true), /smile/); assert.doesNotMatch(names({}), /smile/);
  assert.match(names({}), /harmonious/); assert.doesNotMatch(bestFeatures(flat(.9)).map(x => x.name).join(), /harmonious/);
});
