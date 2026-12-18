import { useEffect, useMemo, useRef, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useSpace, Board, RoundBreak, praise, MAX_ROUNDS, ROUND_TIME_MS } from './shared.jsx';

export const howTo = [
  'Tap a card to turn it over, then tap a second card.',
  'If the two pictures match, they stay face up. If not, they turn back over. Try to remember where each picture was.',
  'Find all the pairs to finish the board. There is no timer.',
];

// rows × cols for levels 1–20 (level 20 is 12 × 12, 72 pairs).
const GRIDS = [
  [2, 2], [2, 3], [3, 4], [4, 4], [4, 5], [4, 6], [5, 6], [6, 6], [6, 7], [6, 8],
  [7, 8], [8, 8], [8, 9], [8, 10], [9, 10], [10, 10], [10, 11], [10, 12], [11, 12], [12, 12],
];

const PICTURES = [...'🐶🐱🐭🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦆🦉🐴🦄🐝🐞🦋🐢🐙🐠🐳🦒🐘🍎🍐🍊🍋🍌🍉🍇🍓🍒🍑🍍🥝🥕🌽🥦🍄🧀🍞🥨🍩🍪🎂🌻🌹🌵🌲🍁⭐🌙🌈⚽🎈🎁🔑⏰📚🎸🚗🚲🏠⛵🎩']
  .filter((c) => c.trim());

export function gridFor(level) {
  return GRIDS[Math.min(GRIDS.length, Math.max(1, level)) - 1];
}

function makeBoard(level, seed) {
  const [rows, cols] = gridFor(level);
  const pairs = (rows * cols) / 2;
  const rng = makeRng(seed);
  const pics = shuffle(PICTURES, rng).slice(0, pairs);
  const cards = shuffle([...pics, ...pics], rng).map((pic, i) => ({ id: i, pic }));
  return { rows, cols, pairs, cards };
}

// Pair attempts compared with the number of pairs.
export function judge(moves, pairs) {
  if (moves <= pairs * 1.8 + 1) return 'up';
  if (moves > pairs * 3 + 2) return 'down';
  return 'hold';
}

export default function CardMatch({ level, onRound, onFinish, seed }) {
  const [round, setRound] = useState(0);
  const [lvl, setLvl] = useState(level);
  const [phase, setPhase] = useState('play'); // play | break
  const started = useRef(Date.now());
  const board = useMemo(() => makeBoard(lvl, `${seed}|cm|${round}`), [lvl, seed, round]);
  const [open, setOpen] = useState([]); // up to 2 ids being shown
  const [matched, setMatched] = useState(() => new Set());
  const [moves, setMoves] = useState(0);
  const timer = useRef(null);
  const [ref, space] = useSpace();

  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (card) => {
    if (phase !== 'play' || matched.has(card.id) || open.includes(card.id)) return;
    if (open.length === 2) {
      // A third tap turns the unmatched pair back right away.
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
        if (done.size === board.cards.length) finishBoard(m);
      } else {
        timer.current = setTimeout(() => setOpen([]), 1100);
      }
    }
  };

  const finishBoard = (m) => {
    const outcome = judge(m, board.pairs);
    const newLevel = onRound(outcome);
    setLvl(newLevel);
    const more = round + 1 < MAX_ROUNDS && Date.now() - started.current < ROUND_TIME_MS;
    if (more) setTimeout(() => setPhase('break'), 500);
    else setTimeout(() => onFinish({ rounds: round + 1 }), 700);
  };

  const nextBoard = () => {
    setRound((r) => r + 1);
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setPhase('play');
  };

  if (phase === 'break') {
    const [r, c] = gridFor(lvl);
    return (
      <RoundBreak title={praise(round)} detail={`Next board: ${r} × ${c} cards.`}
        onNext={nextBoard} onStop={() => onFinish({ rounds: round + 1 })} />
    );
  }

  const gap = board.cols > 8 ? 5 : 10;
  const size = Math.floor(Math.min(
    (Math.min(space.w, 1200) - gap * (board.cols - 1)) / board.cols,
    (space.h - gap * (board.rows - 1)) / board.rows,
    150,
  ));
  const font = Math.max(18, Math.floor(size * 0.58));

  return (
    <>
      <p className="prompt small">
        Pairs found: {matched.size / 2} of {board.pairs}
      </p>
      <Board innerRef={ref}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${board.cols}, ${size}px)`, gap }}>
          {board.cards.map((card) => {
            const up = open.includes(card.id) || matched.has(card.id);
            const isMatched = matched.has(card.id);
            return (
              <button key={card.id} className="tile" onClick={() => tap(card)}
                aria-label={up ? card.pic : 'Hidden card'}
                style={{
                  width: size, height: size, fontSize: font, borderRadius: Math.max(8, size * 0.16),
                  background: up ? (isMatched ? 'var(--good-wash)' : '#fff') : 'var(--purple)',
                  borderColor: up ? (isMatched ? '#9fd6bd' : 'var(--purple-soft)') : 'var(--purple-dark)',
                  animation: up && !isMatched ? 'pop 0.25s ease' : undefined,
                }}>
                {up ? <span aria-hidden="true">{card.pic}</span> : <CardBack size={size} />}
              </button>
            );
          })}
        </div>
      </Board>
    </>
  );
}

function CardBack({ size }) {
  const s = Math.floor(size * 0.42);
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M30 34 h12 a8 8 0 1 1 16 0 h12 v12 a8 8 0 1 1 0 16 v12 h-12 a8 8 0 1 0 -16 0 h-12 v-12 a8 8 0 1 0 0 -16 z"
        transform="translate(50 50) scale(1.12) translate(-52 -52)" fill="rgba(255,255,255,0.28)" />
    </svg>
  );
}
