// Board helpers that live in .jsx files are checked through a quick esbuild-free import:
// vite's bundler handles JSX in the app; here we only test the plain-JS game logic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween, makeRng } from '../src/engine/random.js';

test('date helpers', () => {
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(daysBetween('2027-01-01', '2027-01-08'), 7);
});

test('seeded random is repeatable', () => {
  const a = makeRng('x'), b = makeRng('x');
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
});
