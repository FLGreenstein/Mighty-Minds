import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makePuzzle, prepareWords, judgeWords, stepFor as wordStep } from '../src/games/wordLogic.js';

const words = prepareWords(JSON.parse(readFileSync(new URL('../src/data/words.json', import.meta.url))));

test('word puzzles have enough words at every level', () => {
  for (let level = 1; level <= 20; level++) {
    for (let i = 0; i < 5; i++) {
      const p = makePuzzle(level, `t${level}-${i}`, words);
      assert.equal(p.letters.length, wordStep(level)[0]);
      assert.ok(p.all.length >= p.target, `level ${level}: ${p.all.length} < ${p.target}`);
      for (const w of p.all) assert.ok(words.acceptSet.has(w));
    }
  }
});

test('word builder judging', () => {
  assert.equal(judgeWords({ found: 5, target: 5, hints: 0 }), 'up');
  assert.equal(judgeWords({ found: 5, target: 5, hints: 3 }), 'hold');
  assert.equal(judgeWords({ found: 3, target: 5, hints: 0, gaveUp: true }), 'hold');
  assert.equal(judgeWords({ found: 1, target: 5, hints: 0, gaveUp: true }), 'down');
});
