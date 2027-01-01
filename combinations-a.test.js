import test from 'node:test';
import { everyCombination } from './combinations.js';
test('every theme, place and combination of limits gives three full looks and never breaks a limit, necklines 0, 1', () => everyCombination([0, 1]));
