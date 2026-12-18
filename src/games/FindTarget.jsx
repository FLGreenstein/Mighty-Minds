import { useMemo, useRef, useState } from 'react';
import { makeRng, shuffle, pick } from '../engine/random.js';
import { useSpace, Board, RoundBreak, praise } from './shared.jsx';

export const howTo = [
  'Look at the shape in the box at the top. That is your target.',
  'Find every shape on the board that matches it exactly, with the same shape and the same color, and tap it.',
  'Take your time. There is no timer. If you get stuck, tap Show me.',
];

const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'hexagon'];
const COLORS = {
  purple: '#6a4fd6',
  gold: '#f2b705',
  green: '#2f8f6b',
  blue: '#2c6fb7',
  pink: '#c94f8f',
};
const COLOR_NAMES = Object.keys(COLORS);
const ROUNDS = 5;

// Board for a level: how many shapes, how many targets, how many lookalikes.
export function boardSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  return {
    count: Math.round(6 + (l - 1) * 3.9),
    targets: l <= 6 ? 1 : l <= 13 ? 2 : 3,
    lookalike: Math.min(0.85, Math.max(0, (l - 3) / 17)),
  };
}

function makeBoard(level, seed) {
  const rng = makeRng(seed);
  const spec = boardSpec(level);
  const target = { shape: pick(SHAPES, rng), color: pick(COLOR_NAMES, rng) };
  const items = [];
  for (let i = 0; i < spec.targets; i++) items.push({ ...target, isTarget: true });
  while (items.length < spec.count) {
    let it;
    if (rng() < spec.lookalike) {
      // Same shape, other color, or same color, other shape.
      it = rng() < 0.5
        ? { shape: target.shape, color: pick(COLOR_NAMES.filter((c) => c !== target.color), rng) }
        : { shape: pick(SHAPES.filter((s) => s !== target.shape), rng), color: target.color };
    } else {
      it = {
        shape: pick(SHAPES.filter((s) => s !== target.shape), rng),
        color: pick(COLOR_NAMES.filter((c) => c !== target.color), rng),
      };
    }
    items.push({ ...it, isTarget: false });
  }
  const cols = Math.ceil(Math.sqrt(spec.count * 1.6));
  const rows = Math.ceil(spec.count / cols);
  const cells = shuffle([...Array(rows * cols).keys()], rng).slice(0, items.length);
  return {
    target,
    rows,
    cols,
    items: shuffle(items, rng).map((it, i) => ({
      ...it,
      id: i,
      cell: cells[i],
      rot: it.shape === 'circle' ? 0 : Math.floor(rng() * 4) * 15 - 22,
      jx: (rng() - 0.5) * 0.3,
      jy: (rng() - 0.5) * 0.3,
    })),
  };
}

export function judgeFind(misses, usedShowMe) {
  if (usedShowMe) return 'down';
  if (misses === 0) return 'up';
  if (misses === 1) return 'hold';
  return 'down';
}

export default function FindTarget({ level, onRound, onFinish, seed }) {
  const [round, setRound] = useState(0);
  const [lvl, setLvl] = useState(level);
  const board = useMemo(() => makeBoard(lvl, `${seed}|ft|${round}`), [lvl, seed, round]);
  const [found, setFound] = useState(() => new Set());
  const [wrong, setWrong] = useState(null);
  const [misses, setMisses] = useState(0);
  const [showMe, setShowMe] = useState(false);
  const [phase, setPhase] = useState('play');
  const wrongTimer = useRef(null);
  const [ref, space] = useSpace();

  const totalTargets = board.items.filter((i) => i.isTarget).length;

  const tap = (it) => {
    if (phase !== 'play' || found.has(it.id)) return;
    if (it.isTarget) {
      const f = new Set(found).add(it.id);
      setFound(f);
      if (f.size === totalTargets) {
        const nl = onRound(judgeFind(misses, showMe));
        setLvl(nl);
        setTimeout(() => (round + 1 < ROUNDS ? setPhase('break') : onFinish({ rounds: round + 1 })), 600);
      }
    } else {
      setMisses(misses + 1);
      setWrong(it.id);
      clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrong(null), 700);
    }
  };

  const next = () => {
    setRound(round + 1);
    setFound(new Set());
    setMisses(0);
    setShowMe(false);
    setPhase('play');
  };

  if (phase === 'break') {
    return <RoundBreak title={praise(round)} detail={`Board ${round + 2} of ${ROUNDS}.`} onNext={next}
      onStop={() => onFinish({ rounds: round + 1 })} />;
  }

  const cell = Math.floor(Math.min(Math.min(space.w, 1100) / board.cols, space.h / board.rows, 120));
  const shapeSize = Math.max(40, Math.floor(cell * 0.78));

  return (
    <>
      <div className="row" style={{ justifyContent: 'center', gap: 20 }}>
        <div className="card" style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: '1.1rem' }}>Find every</span>
          <Shape shape={board.target.shape} color={COLORS[board.target.color]} size={58} />
        </div>
        <span className="prompt small">Found {found.size} of {totalTargets}</span>
        <button className="btn quiet" onClick={() => setShowMe(true)} disabled={showMe}>Show me</button>
      </div>
      <Board innerRef={ref}>
        <div style={{ position: 'relative', width: cell * board.cols, height: cell * board.rows }}>
          {board.items.map((it) => {
            const r = Math.floor(it.cell / board.cols);
            const c = it.cell % board.cols;
            const isFound = found.has(it.id);
            const glow = showMe && it.isTarget && !isFound;
            return (
              <button key={it.id} onClick={() => tap(it)} className="tile"
                aria-label={`${it.color} ${it.shape}`}
                style={{
                  position: 'absolute', width: cell, height: cell,
                  left: c * cell + it.jx * (cell - shapeSize), top: r * cell + it.jy * (cell - shapeSize),
                  background: isFound ? 'var(--good-wash)' : 'transparent',
                  border: isFound ? '3px solid var(--good)' : glow ? '3px dashed var(--purple)' : '3px solid transparent',
                  borderRadius: '50%',
                  animation: wrong === it.id ? 'nudge 0.4s ease' : glow ? 'pop 1.2s ease infinite' : undefined,
                }}>
                <Shape shape={it.shape} color={COLORS[it.color]} size={shapeSize} rot={it.rot} />
              </button>
            );
          })}
        </div>
      </Board>
    </>
  );
}

export function Shape({ shape, color, size, rot = 0 }) {
  const common = { fill: color, stroke: 'rgba(22,32,61,0.35)', strokeWidth: 3, strokeLinejoin: 'round' };
  let el;
  switch (shape) {
    case 'circle': el = <circle cx="50" cy="50" r="38" {...common} />; break;
    case 'square': el = <rect x="15" y="15" width="70" height="70" rx="8" {...common} />; break;
    case 'triangle': el = <path d="M50 12 L88 84 H12 Z" {...common} />; break;
    case 'star': el = <path d="M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z" {...common} />; break;
    case 'heart': el = <path d="M50 86 C10 58 8 30 28 20 C40 14 50 22 50 32 C50 22 60 14 72 20 C92 30 90 58 50 86 Z" {...common} />; break;
    case 'diamond': el = <path d="M50 8 L88 50 L50 92 L12 50 Z" {...common} />; break;
    default: el = <path d="M30 14 H70 L90 50 L70 86 H30 L10 50 Z" {...common} />;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ transform: `rotate(${rot}deg)` }}>
      {el}
    </svg>
  );
}
