import test from 'node:test';
import { everyCombination } from './combinations.js';
test('every theme, place and combination of limits gives three full looks and never breaks a limit, necklines 2, 3', () => everyCombination([2, 3]));
