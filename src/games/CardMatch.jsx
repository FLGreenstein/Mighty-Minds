import { useEffect, useMemo, useRef, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useSpace, Board, useRounds } from './shared.jsx';
import { DECK, Shape } from './symbols.jsx';

export const howTo = [
  'Tap a card to turn it over, then tap a second card.',
  'If the two symbols match exactly, same shape and same color, they stay face up. If not, they turn back over.',
  'Find every pair to clear the board. There is no timer.',
];

// rows × cols for levels 1–20 (level 20 is 12 × 12, 72 pairs).
const GRIDS = [
  [2, 2], [2, 3], [3, 4], [4, 4], [4, 5], [4, 6], [5, 6], [6, 6], [6, 7], [6, 8],
  [7, 8], [8, 8], [8, 9], [8, 10], [9, 10], [10, 10], [10, 11], [10, 12], [11, 12], [12, 12],
];

export function gridFor(level) {
  return GRIDS[Math.min(GRIDS.length, Math.max(1, level)) - 1];
}

function makeBoard(level, seed) {
  const [rows, cols] = gridFor(level);
  const pairs = (rows * cols) / 2;
  const rng = makeRng(seed);
  // Small boards use the most distinct symbols; big boards use the whole deck.
  const pool = pairs <= 12 ? DECK.slice(0, 12) : DECK;
  const pics = shuffle(pool, rng).slice(0, pairs).map((p) => `${p.shape}|${p.color}`);
  const cards = shuffle([...pics, ...pics], rng).map((pic, i) => ({ id: i, pic }));
  return { rows, cols, pairs, cards };
}

// Pair attempts compared with the number of pairs.
export function judge(moves, pairs) {
  if (moves <= pairs * 1.8 + 1) return 'up';
  if (moves > pairs * 3 + 2) return 'down';
  return 'hold';
}

export default function CardMatch(props) {
  const r = useRounds(props);
  if (r.breakScreen) return r.breakScreen;
  return <CardBoard key={r.key} level={r.lvl} seed={`${props.seed}|cm|${r.round}`} onDone={r.endRound} />;
}

function CardBoard({ level, seed, onDone }) {
  const board = useMemo(() => makeBoard(level, seed), [level, seed]);
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState(() => new Set());
  const [moves, setMoves] = useState(0);
  const timer = useRef(null);
  const [ref, space] = useSpace();

  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (card) => {
    if (matched.has(card.id) || open.includes(card.id) || matched.size === board.cards.length) return;
    if (open.length === 2) {
      clearTimeout(timer.current);
      setOpen([card.id]);
      return;
    }
    const next = [...open, card.id];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next.map((id) => board.cards[id]);
      const m = moves + 1;
      setMoves(m);
      if (a.pic === b.pic) {
        const done = new Set(matched).add(a.id).add(b.id);
        setMatched(done);
        setOpen([]);
        if (done.size === board.cards.length) {
          onDone(judge(m, board.pairs), `${board.pairs} pairs in ${m} turns. A perfect memory needs about ${Math.round(board.pairs * 1.6)}.`);
        }
      } else {
        timer.current = setTimeout(() => setOpen([]), 1100);
      }
    }
  };

  const gap = board.cols > 8 ? 5 : 10;
  const size = Math.floor(Math.min(
    (Math.min(space.w, 1200) - gap * (board.cols - 1)) / board.cols,
    (space.h - gap * (board.rows - 1)) / board.rows,
    140,
  ));

  return (
    <>
      <p className="prompt small">{board.rows} × {board.cols} · Pairs found {matched.size / 2} of {board.pairs} · Turns {moves}</p>
      <Board innerRef={ref}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${board.cols}, ${size}px)`, gap }}>
          {board.cards.map((card) => {
            const up = open.includes(card.id) || matched.has(card.id);
            const isMatched = matched.has(card.id);
            const [shape, color] = card.pic.split('|');
            return (
              <button key={card.id} className="tile" onClick={() => tap(card)}
                aria-label={up ? `${color} ${shape}` : 'Hidden card'}
                style={{
                  width: size, height: size, borderRadius: Math.max(6, size * 0.12),
                  background: up ? (isMatched ? 'var(--good-wash)' : '#fff') : 'var(--ink)',
                  borderColor: up ? (isMatched ? '#b9dcc9' : 'var(--purple-soft)') : 'var(--ink)',
                  opacity: isMatched ? 0.75 : 1,
                }}>
                {up ? <Shape shape={shape} color={color} size={Math.floor(size * 0.7)} /> : <CardBack size={size} />}
              </button>
            );
          })}
        </div>
      </Board>
    </>
  );
}

function CardBack({ size }) {
  const s = Math.floor(size * 0.5);
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="18" y="18" width="64" height="64" rx="6" fill="none" stroke="rgba(233,185,73,0.55)" strokeWidth="3" transform="rotate(45 50 50)" />
      <circle cx="50" cy="50" r="6" fill="rgba(233,185,73,0.7)" />
    </svg>
  );
}
