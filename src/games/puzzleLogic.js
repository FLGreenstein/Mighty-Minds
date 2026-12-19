// Number puzzle generators, kept apart from the screens so they can be tested.
import { makeRng, shuffle } from '../engine/random.js';

/* ---------- Sudoku (4×4, 6×6, 9×9) ---------- */

export function sudokuSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  if (l <= 6) return { n: 4, br: 2, bc: 2, givens: 13 - l };
  if (l <= 13) return { n: 6, br: 2, bc: 3, givens: 30 - (l - 7) * 2 };
  return { n: 9, br: 3, bc: 3, givens: 46 - (l - 14) * 3 };
}

function ok(grid, n, br, bc, r, c, v) {
  for (let i = 0; i < n; i++) if (grid[r * n + i] === v || grid[i * n + c] === v) return false;
  const r0 = r - (r % br), c0 = c - (c % bc);
  for (let i = 0; i < br; i++) for (let j = 0; j < bc; j++) if (grid[(r0 + i) * n + c0 + j] === v) return false;
  return true;
}

function fill(grid, n, br, bc, rng) {
  const i = grid.indexOf(0);
  if (i < 0) return true;
  const r = Math.floor(i / n), c = i % n;
  for (const v of shuffle([...Array(n)].map((_, k) => k + 1), rng)) {
    if (ok(grid, n, br, bc, r, c, v)) {
      grid[i] = v;
      if (fill(grid, n, br, bc, rng)) return true;
      grid[i] = 0;
    }
  }
  return false;
}

export function countSolutions(grid, n, br, bc, limit = 2) {
  const g = [...grid];
  let count = 0;
  const solve = () => {
    // Pick the empty cell with fewest options.
    let best = -1, bestOpts = null;
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const r = Math.floor(i / n), c = i % n;
      const opts = [];
      for (let v = 1; v <= n; v++) if (ok(g, n, br, bc, r, c, v)) opts.push(v);
      if (!opts.length) return;
      if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; }
    }
    if (best < 0) { count++; return; }
    for (const v of bestOpts) {
      g[best] = v;
      solve();
      g[best] = 0;
      if (count >= limit) return;
    }
  };
  solve();
  return count;
}

export function makeSudoku(level, seed) {
  const { n, br, bc, givens } = sudokuSpec(level);
  const rng = makeRng(seed);
  const solution = Array(n * n).fill(0);
  fill(solution, n, br, bc, rng);
  const puzzle = [...solution];
  let filled = n * n;
  for (const i of shuffle([...puzzle.keys()], rng)) {
    if (filled <= givens) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, n, br, bc) !== 1) puzzle[i] = keep;
    else filled--;
  }
  return { n, br, bc, puzzle, solution };
}

/* ---------- Number Pyramid ---------- */

export function pyramidSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  const rows = l <= 4 ? 3 : l <= 10 ? 4 : l <= 16 ? 5 : 6;
  const maxBase = l <= 2 ? 5 : l <= 6 ? 9 : l <= 12 ? 15 : 25;
  return { rows, maxBase, hidden: Math.min(0.7, 0.35 + l * 0.02) };
}

// rows[0] is the bottom row. Each block is the sum of the two below it.
export function buildPyramid(base) {
  const rows = [base];
  while (rows[rows.length - 1].length > 1) {
    const b = rows[rows.length - 1];
    rows.push(b.slice(1).map((v, i) => v + b[i]));
  }
  return rows;
}

// Fills in what can be worked out, one block at a time. Returns the solved rows or null.
export function propagate(rows) {
  const g = rows.map((r) => [...r]);
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < g.length - 1; r++) {
      for (let i = 0; i < g[r + 1].length; i++) {
        const a = g[r][i], b = g[r][i + 1], s = g[r + 1][i];
        if (s == null && a != null && b != null) { g[r + 1][i] = a + b; changed = true; }
        else if (s != null && a == null && b != null) { g[r][i] = s - b; changed = true; }
        else if (s != null && a != null && b == null) { g[r][i + 1] = s - a; changed = true; }
      }
    }
  }
  return g.every((r) => r.every((v) => v != null)) ? g : null;
}

export function makePyramid(level, seed) {
  const spec = pyramidSpec(level);
  const rng = makeRng(seed);
  const base = Array.from({ length: spec.rows }, () => 1 + Math.floor(rng() * spec.maxBase));
  const full = buildPyramid(base);
  const cells = full.flatMap((r, ri) => r.map((_, i) => [ri, i]));
  const puzzle = full.map((r) => [...r]);
  const want = Math.round(cells.length * spec.hidden);
  let hidden = 0;
  for (const [r, i] of shuffle(cells, rng)) {
    if (hidden >= want) break;
    const keep = puzzle[r][i];
    puzzle[r][i] = null;
    if (propagate(puzzle)) hidden++;
    else puzzle[r][i] = keep;
  }
  return { full, puzzle };
}

/* ---------- Making Change ---------- */

export const MONEY = [
  { c: 2000, label: '$20', bill: true }, { c: 1000, label: '$10', bill: true }, { c: 500, label: '$5', bill: true },
  { c: 100, label: '$1', bill: true }, { c: 25, label: '25¢' }, { c: 10, label: '10¢' }, { c: 5, label: '5¢' }, { c: 1, label: '1¢' },
];

const ITEMS = ['a loaf of bread', 'a newspaper', 'a coffee', 'a bunch of flowers', 'a birthday card', 'a box of tea', 'a pair of socks',
  'a jar of honey', 'stamps', 'a paperback', 'a bag of apples', 'a muffin', 'a magazine', 'light bulbs', 'a notebook', 'batteries'];

export function changeSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  return { cents: l >= 4, fewest: l >= 12, maxPrice: l <= 3 ? 5 : l <= 8 ? 10 : l <= 14 ? 20 : 50, multi: l >= 15 };
}

export function makeChangeProblem(level, seed) {
  const spec = changeSpec(level);
  const rng = makeRng(seed);
  const dollars = 1 + Math.floor(rng() * (spec.maxPrice - 1));
  const cents = spec.cents ? [0, 5, 10, 15, 25, 35, 40, 49, 50, 60, 75, 89, 95, 99][Math.floor(rng() * 14)] : 0;
  let price = dollars * 100 + cents;
  const items = [ITEMS[Math.floor(rng() * ITEMS.length)]];
  if (spec.multi) {
    const extra = 100 + Math.floor(rng() * 500) + (spec.cents ? 5 * Math.floor(rng() * 19) : 0);
    items.push(ITEMS[Math.floor(rng() * ITEMS.length)]);
    price += extra;
  }
  const paid = [500, 1000, 2000, 5000, 10000].find((p) => p > price) || 10000;
  return { items, price, paid, change: paid - price, fewest: spec.fewest };
}

export function fewestPieces(amount) {
  let n = 0;
  for (const m of MONEY) { n += Math.floor(amount / m.c); amount %= m.c; }
  return n;
}

export const fmt = (cents) => `$${(cents / 100).toFixed(2)}`;
