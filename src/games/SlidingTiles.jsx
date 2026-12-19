import { useState } from 'react';
import { makeRng } from '../engine/random.js';
import { useSpace, Board, useRounds } from './shared.jsx';

export const howTo = [
  'Put the numbers back in order: 1, 2, 3 across the top row, and so on, with the empty space at the end.',
  'Tap any tile in the same row or column as the empty space to slide it over.',
  'The small picture shows what the finished board looks like. Take as long as you like.',
];

// [size, scramble moves] for levels 1–20.
const STEPS = [
  [3, 4], [3, 6], [3, 8], [3, 12], [3, 16], [3, 22], [3, 30],
  [4, 12], [4, 18], [4, 24], [4, 32], [4, 44], [4, 60], [4, 80],
  [5, 30], [5, 45], [5, 60], [5, 80], [5, 110], [5, 150],
];

export function stepFor(level) {
  return STEPS[Math.min(STEPS.length, Math.max(1, level)) - 1];
}

const solvedBoard = (n) => [...Array(n * n - 1).keys()].map((i) => i + 1).concat(0);
const isSolved = (b) => b.every((v, i) => v === (i === b.length - 1 ? 0 : i + 1));

// Scrambles by making random legal moves from the solved board, so it can always be solved.
export function scramble(n, moves, seed) {
  const rng = makeRng(seed);
  let b = solvedBoard(n);
  let gap = b.length - 1;
  let prev = -1;
  for (let i = 0; i < moves || isSolved(b); i++) {
    const r = Math.floor(gap / n);
    const c = gap % n;
    const options = [];
    if (r > 0) options.push(gap - n);
    if (r < n - 1) options.push(gap + n);
    if (c > 0) options.push(gap - 1);
    if (c < n - 1) options.push(gap + 1);
    const choices = options.filter((o) => o !== prev);
    const to = choices[Math.floor(rng() * choices.length)];
    b = [...b];
    [b[gap], b[to]] = [b[to], b[gap]];
    prev = gap;
    gap = to;
  }
  return b;
}

export function judgeSlide(moves, scrambleMoves, gaveUp) {
  if (gaveUp) return 'down';
  if (moves <= scrambleMoves * 2 + 6) return 'up';
  if (moves <= scrambleMoves * 4 + 20) return 'hold';
  return 'down';
}

const ROW_COLORS = ['#f3dfa2', '#d9d2f3', '#cfe6d8', '#cfe0f2', '#f1d3dc'];

export default function SlidingTiles(props) {
  const r = useRounds(props);
  if (r.breakScreen) return r.breakScreen;
  return <TileBoard key={r.key} level={r.lvl} seed={`${props.seed}|st|${r.round}`} onDone={r.endRound} />;
}

function TileBoard({ level, seed, onDone }) {
  const [n, k] = stepFor(level);
  const [board, setBoard] = useState(() => scramble(n, k, seed));
  const [moves, setMoves] = useState(0);
  const [over, setOver] = useState(false);
  const [ref, space] = useSpace();

  const tap = (idx) => {
    if (over) return;
    const gap = board.indexOf(0);
    const gr = Math.floor(gap / n), gc = gap % n;
    const r = Math.floor(idx / n), c = idx % n;
    if ((r !== gr && c !== gc) || idx === gap) return;
    const b = [...board];
    const step = r === gr ? (c < gc ? -1 : 1) : (r < gr ? -n : n);
    let g = gap;
    let count = 0;
    while (g !== idx) {
      b[g] = b[g + step];
      b[g + step] = 0;
      g += step;
      count++;
    }
    setBoard(b);
    const m = moves + count;
    setMoves(m);
    if (isSolved(b)) {
      setOver(true);
      onDone(judgeSlide(m, k, false), `${n} × ${n} board solved in ${m} moves.`);
    }
  };

  const giveUp = () => {
    setOver(true);
    onDone('down', 'No problem. The next board will be a little gentler.', { final: true });
  };

  const gapPx = 8;
  const size = Math.floor(Math.min((Math.min(space.w - 260, 700) - gapPx * (n - 1)) / n, (space.h - gapPx * (n - 1)) / n, 140));

  return (
    <>
      <p className="prompt small">{n} × {n} · Moves {moves}</p>
      <Board innerRef={ref}>
        <div className="row" style={{ gap: 36, alignItems: 'center', flexWrap: 'nowrap' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, ${size}px)`, gap: gapPx, padding: 10,
            background: 'var(--purple-wash)', borderRadius: 14, border: '1px solid var(--line)' }}>
            {board.map((v, i) => v === 0 ? (
              <div key="gap" style={{ width: size, height: size }} />
            ) : (
              <button key={v} className="tile" onClick={() => tap(i)} aria-label={`Tile ${v}`}
                style={{
                  width: size, height: size, fontSize: Math.floor(size * 0.4), fontWeight: 700,
                  background: ROW_COLORS[Math.floor((v - 1) / n) % ROW_COLORS.length],
                  borderColor: v === i + 1 ? 'var(--good)' : 'rgba(31,36,51,0.18)', borderWidth: 3,
                }}>
                {v}
              </button>
            ))}
          </div>
          <div className="stack" style={{ alignItems: 'center', gap: 10 }}>
            <span className="muted">Goal</span>
            <Mini n={n} />
            <button className="btn quiet" onClick={giveUp} disabled={over}>I'm stuck</button>
          </div>
        </div>
      </Board>
    </>
  );
}

function Mini({ n }) {
  const s = Math.floor(150 / n);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, ${s}px)`, gap: 3 }}>
      {solvedBoard(n).map((v) => (
        <div key={v} style={{
          width: s, height: s, borderRadius: 6, display: 'grid', placeItems: 'center',
          fontSize: Math.floor(s * 0.45), fontWeight: 700,
          background: v ? ROW_COLORS[Math.floor((v - 1) / n) % ROW_COLORS.length] : 'transparent',
        }}>{v || ''}</div>
      ))}
    </div>
  );
}
