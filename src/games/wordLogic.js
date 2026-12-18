// Word Builder rules, kept apart from the screen so they can be tested.
import { makeRng, pick, shuffle } from '../engine/random.js';

// [letters, words to find] for levels 1–20.
const STEPS = [
  [4, 2], [4, 3], [5, 3], [5, 4], [5, 5], [6, 5], [6, 6], [6, 8], [7, 8], [7, 10],
  [7, 12], [8, 12], [8, 14], [8, 16], [8, 18], [9, 18], [9, 20], [9, 22], [9, 24], [9, 25],
];

export function stepFor(level) {
  return STEPS[Math.min(STEPS.length, Math.max(1, level)) - 1];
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

// Picks a seed word whose letters hide enough words for this level.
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

export function prepareWords(raw) {
  return {
    acceptList: raw.accept.split(' '),
    acceptSet: new Set(raw.accept.split(' ')),
    seeds: Object.fromEntries(Object.entries(raw.seeds).map(([n, s]) => [n, s.split(' ')])),
  };
}

export function judgeWords({ found, target, hints, gaveUp }) {
  if (found >= target) return hints <= 1 ? 'up' : 'hold';
  if (gaveUp && found >= target / 2) return 'hold';
  return 'down';
}
