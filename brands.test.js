import test from 'node:test';
import assert from 'node:assert/strict';
import { BRANDS, fromBrand, isGlobal } from './brands.js';
import { searchFor, FAVOURITES } from './catalog.js';
import { IDEAS } from './pieces.js';

test('brands: each shop is in one list, and a pick keeps the others out', () => {
  const all = Object.values(BRANDS).flat(), hosts = all.map(b => b[1].replace(/^www\./, ''));
  assert.equal(new Set(hosts).size, hosts.length);
  for (const h of FAVOURITES.IN2) assert.ok(isGlobal(h), `${h} is an overseas name`);
  assert.ok(fromBrand('www.libas.in', 'in') && !fromBrand('www.libas.in', 'global') && fromBrand('libas.in', 'www.libas.in') && !fromBrand('suta.in', 'www.libas.in') && fromBrand('suta.in', ''));
});
test('brands: the search asks only the right shops', () => {
  for (const p of IDEAS) for (const part of ['1', '2']) {
    const s = searchFor({ piece: p.name, country: 'IN', brand: 'in', part });
    if (s) { assert.ok(s.filters.shops.length, p.name); assert.ok(!s.filters.shops.some(isGlobal), p.name); }
  }
  const piece = IDEAS[0].name;
  assert.ok(searchFor({ piece, country: 'IN', brand: 'global' }).filters.shops.every(isGlobal));
  assert.deepEqual(searchFor({ piece, country: 'IN', brand: 'www.libas.in' }).filters.shops, ['www.libas.in']);
  assert.equal(searchFor({ piece, country: 'IN', brand: 'www.libas.in', part: '3' }), null, 'never falls back to other shops');
  assert.equal(searchFor({ piece, country: 'IN', brand: 'evil.example' }), null);
});
