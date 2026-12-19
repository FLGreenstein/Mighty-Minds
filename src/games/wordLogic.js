// Word game rules, kept apart from the screens so they can be tested.
import { makeRng, pick, shuffle } from '../engine/random.js';

let wordsPromise = null;
export const loadWords = () =>
  (wordsPromise ||= import('../data/words.json').then((m) => prepareWords(m.default)));

export function prepareWords(raw) {
  const acceptList = raw.accept.split(' ');
  return {
    acceptList,
    acceptSet: new Set(acceptList),
    seeds: Object.fromEntries(Object.entries(raw.seeds).map(([n, s]) => [n, s.split(' ')])),
  };
}

function counts(word) {
  const c = {};
  for (const ch of word) c[ch] = (c[ch] || 0) + 1;
  return c;
}

export function canMake(word, letterCounts) {
  const c = {};
  for (const ch of word) {
    c[ch] = (c[ch] || 0) + 1;
    if (c[ch] > (letterCounts[ch] || 0)) return false;
  }
  return true;
}

export function wordsFrom(letters, accept) {
  const lc = counts(letters);
  return accept.filter((w) => w.length <= letters.length && canMake(w, lc));
}

/* ---------- Word Builder ---------- */

// [letters, words to find] for levels 1–20.
const STEPS = [
  [4, 2], [4, 3], [5, 3], [5, 4], [5, 5], [6, 5], [6, 6], [6, 8], [7, 8], [7, 10],
  [7, 12], [8, 12], [8, 14], [8, 16], [8, 18], [9, 18], [9, 20], [9, 22], [9, 24], [9, 25],
];

export function stepFor(level) {
  return STEPS[Math.min(STEPS.length, Math.max(1, level)) - 1];
}

export function makePuzzle(level, seed, wordsData) {
  const [len, wanted] = stepFor(level);
  const accept = wordsData.acceptList;
  const seeds = wordsData.seeds[len];
  const rng = makeRng(seed);
  let best = null;
  for (let i = 0; i < 40; i++) {
    const word = pick(seeds, rng);
    const all = wordsFrom(word, accept);
    if (!best || all.length > best.all.length) best = { word, all };
    if (all.length >= Math.ceil(wanted / 0.6)) {
      best = { word, all };
      break;
    }
  }
  const target = Math.max(2, Math.min(wanted, Math.floor(best.all.length * 0.6)));
  let letters = shuffle([...best.word], rng);
  if (letters.join('') === best.word) letters = letters.reverse();
  return { seedWord: best.word, letters, all: best.all.sort((a, b) => a.length - b.length || a.localeCompare(b)), target };
}

export function judgeWords({ found, target, hints, gaveUp }) {
  if (found >= target) return hints <= 1 ? 'up' : 'hold';
  if (gaveUp && found >= target / 2) return 'hold';
  return 'down';
}

/* ---------- Letter Hive (the daily shared puzzle) ---------- */

export const HIVE_RANKS = [
  ['Getting started', 0], ['Good start', 0.02], ['Moving up', 0.05], ['Good', 0.08], ['Solid', 0.15],
  ['Nice', 0.25], ['Great', 0.4], ['Amazing', 0.5], ['Genius', 0.7],
];

export const hiveScore = (word, letters) =>
  (word.length === 4 ? 1 : word.length) + (new Set(word).size === 7 && [...letters].every((l) => word.includes(l)) ? 7 : 0);

export function hiveWords(letters, center, accept) {
  const set = new Set(letters);
  return accept.filter((w) => w.length >= 4 && w.includes(center) && [...w].every((c) => set.has(c)));
}

// Same puzzle for everyone on a given date.
export function makeHive(date, wordsData) {
  const rng = makeRng(`hive|${date}`);
  const pangrams = wordsData.acceptList.filter((w) => w.length >= 7 && !w.includes('s') && new Set(w).size === 7);
  for (let tries = 0; tries < 200; tries++) {
    const p = pick(pangrams, rng);
    const letters = [...new Set(p)];
    for (const center of shuffle(letters, rng)) {
      const words = hiveWords(letters, center, wordsData.acceptList);
      if (words.length >= 18 && words.length <= 60) {
        const outer = shuffle(letters.filter((l) => l !== center), rng);
        const max = words.reduce((s, w) => s + hiveScore(w, letters), 0);
        return { center, outer, letters, words, max };
      }
    }
  }
  throw new Error('no hive');
}

export function hiveRank(score, max) {
  let r = HIVE_RANKS[0][0];
  for (const [name, f] of HIVE_RANKS) if (score >= Math.ceil(max * f)) r = name;
  return r;
}

/* ---------- Missing Letter ---------- */

export function missingSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  const len = Math.min(9, 4 + Math.floor((l - 1) / 3));
  return { len, blanks: Math.min(len - 2, 1 + Math.floor((l - 1) / 5)) };
}

export function makeMissing(level, seed, wordsData, count = 4) {
  const { len, blanks } = missingSpec(level);
  const rng = makeRng(seed);
  const out = [];
  const used = new Set();
  while (out.length < count) {
    const w = pick(wordsData.seeds[len], rng);
    if (used.has(w)) continue;
    used.add(w);
    const pos = shuffle([...Array(len).keys()], rng).slice(0, blanks).sort((a, b) => a - b);
    out.push({ word: w, pos });
  }
  return out;
}

// Any real word that keeps the shown letters is accepted.
export function fitsMissing(guess, item, acceptSet) {
  if (guess.length !== item.word.length || !acceptSet.has(guess)) return false;
  return [...item.word].every((ch, i) => item.pos.includes(i) || guess[i] === ch);
}

/* ---------- Word Ladder ---------- */

export function ladderSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  return { len: l <= 6 ? 3 : l <= 14 ? 4 : 5, steps: Math.min(6, 2 + Math.floor(l / 4)) };
}

export function neighbors(word, set) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    for (let c = 97; c < 123; c++) {
      const ch = String.fromCharCode(c);
      if (ch === word[i]) continue;
      const w = word.slice(0, i) + ch + word.slice(i + 1);
      if (set.has(w)) out.push(w);
    }
  }
  return out;
}

// Distances from `from` to every word within `maxDepth` steps.
export function bfs(from, set, maxDepth = 12) {
  const dist = new Map([[from, 0]]);
  let frontier = [from];
  for (let d = 1; d <= maxDepth && frontier.length; d++) {
    const next = [];
    for (const w of frontier) for (const n of neighbors(w, set)) if (!dist.has(n)) { dist.set(n, d); next.push(n); }
    frontier = next;
  }
  return dist;
}

export function makeLadder(level, seed, wordsData) {
  const { len, steps } = ladderSpec(level);
  const rng = makeRng(seed);
  const nodes = new Set(wordsData.acceptList.filter((w) => w.length === len));
  const common = new Set(wordsData.seeds[len] || []);
  const starts = [...common].filter((w) => nodes.has(w));
  for (let tries = 0; tries < 60; tries++) {
    const start = pick(starts, rng);
    const dist = bfs(start, nodes, steps);
    const at = [...dist].filter(([w, d]) => d === steps && common.has(w)).map(([w]) => w);
    if (at.length) return { start, end: pick(at, rng), steps, len };
  }
  // Fall back to a shorter ladder.
  const start = pick(starts, rng);
  const dist = bfs(start, nodes, steps);
  const far = [...dist].sort((a, b) => b[1] - a[1])[0];
  return { start, end: far[0], steps: far[1], len };
}

// Next word on a shortest path from `word` to `end`.
export function ladderHint(word, end, set) {
  const fromEnd = bfs(end, set, 12);
  const d = fromEnd.get(word);
  if (d === undefined) return null;
  return neighbors(word, set).find((n) => fromEnd.get(n) === d - 1) || null;
}
