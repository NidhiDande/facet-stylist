import assert from 'node:assert/strict';
import { buildLooks, allowed } from './engine.js';
import { STYLES, OCCASIONS, LIMITS, SHAPES, HEIGHTS } from './data.js';
const soft = { jaw: .1, chin: .15, eyes: .15, brows: .3, lips: .5, length: .2, scale: .25 };
// Every combination of rules. Split by neckline so the files run at the same time.
export function everyCombination(depths) {
  const ids = LIMITS.map(l => l[0]);
  for (const s of STYLES) for (const [place] of OCCASIONS) for (const depth of depths) for (let m = 0; m < 32; m++) for (const { id: shape } of SHAPES) for (const [height] of HEIGHTS) for (const bodies of [[], ['bust', 'tummy']]) {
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
}
