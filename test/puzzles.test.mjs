import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeSudoku, countSolutions, makePyramid, propagate, makeChangeProblem, fewestPieces } from '../src/games/puzzleLogic.js';
import { prepareWords, makeHive, hiveRank, makeLadder, bfs, makeMissing, fitsMissing, ladderHint } from '../src/games/wordLogic.js';

const words = prepareWords(JSON.parse(readFileSync(new URL('../src/data/words.json', import.meta.url))));

test('sudoku has exactly one solution at every level', () => {
  for (const level of [1, 6, 7, 13, 14, 20]) {
    const s = makeSudoku(level, `t${level}`);
    assert.equal(countSolutions(s.puzzle, s.n, s.br, s.bc), 1, `level ${level}`);
    s.puzzle.forEach((v, i) => { if (v) assert.equal(v, s.solution[i]); });
  }
});

test('number pyramids can be worked out', () => {
  for (let level = 1; level <= 20; level += 3) {
    const p = makePyramid(level, `p${level}`);
    assert.deepEqual(propagate(p.puzzle), p.full);
    assert.ok(p.puzzle.flat().some((v) => v == null));
  }
});

test('making change problems are sensible', () => {
  for (let level = 1; level <= 20; level++) {
    const p = makeChangeProblem(level, `c${level}`);
    assert.ok(p.change > 0 && p.paid > p.price);
    assert.ok(fewestPieces(p.change) >= 1);
  }
});

test('letter hive: daily, same for everyone, 18–60 words', () => {
  for (const date of ['2026-12-19', '2026-12-20', '2027-01-01']) {
    const h = makeHive(date, words);
    const again = makeHive(date, words);
    assert.deepEqual(h.words, again.words);
    assert.ok(h.words.length >= 18 && h.words.length <= 60);
    assert.ok(h.words.every((w) => w.includes(h.center) && w.length >= 4));
  }
  assert.equal(hiveRank(0, 100), 'Getting started');
  assert.equal(hiveRank(70, 100), 'Genius');
});

test('word ladders are reachable in the stated steps', () => {
  for (const level of [1, 5, 9, 14, 18]) {
    const l = makeLadder(level, `l${level}`, words);
    const set = new Set(words.acceptList.filter((w) => w.length === l.len));
    assert.equal(bfs(l.start, set, 12).get(l.end), l.steps);
    assert.ok(ladderHint(l.start, l.end, set));
  }
});

test('missing letter accepts the original word', () => {
  for (const level of [1, 10, 20]) {
    for (const item of makeMissing(level, `m${level}`, words)) assert.ok(fitsMissing(item.word, item, words.acceptSet));
  }
});

test('route planner finds the true shortest trip', async () => {
  const { bestRoute, routeLength } = await import('../src/games/routeMath.js');
  const home = { x: 0, y: 0 };
  const stops = [{ x: 3, y: 0 }, { x: 3, y: 3 }, { x: 0, y: 3 }];
  assert.equal(bestRoute(home, stops), 12);
  assert.equal(routeLength(home, [stops[1], stops[0], stops[2]]), 18);
});
