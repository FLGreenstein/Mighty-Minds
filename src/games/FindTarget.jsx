import { useMemo, useRef, useState } from 'react';
import { makeRng, shuffle, pick } from '../engine/random.js';
import { useSpace, Board, useRounds } from './shared.jsx';
import { Shape, SHAPES, COLOR_NAMES } from './symbols.jsx';

export const howTo = [
  'The symbol at the top is your target.',
  'Find every symbol on the board that matches it exactly, same shape and same color, and tap it.',
  'Take your time. If you get stuck, tap Show me.',
];

const BASIC = SHAPES.slice(0, 7);

// Board for a level: how many symbols, how many targets, how many lookalikes.
export function boardSpec(level) {
  const l = Math.min(20, Math.max(1, level));
  return {
    count: Math.round(6 + (l - 1) * 3.9),
    targets: l <= 6 ? 1 : l <= 13 ? 2 : 3,
    lookalike: Math.min(0.85, Math.max(0, (l - 3) / 17)),
    shapes: l >= 12 ? SHAPES : BASIC,
  };
}

function makeBoard(level, seed) {
  const rng = makeRng(seed);
  const spec = boardSpec(level);
  const target = { shape: pick(spec.shapes, rng), color: pick(COLOR_NAMES, rng) };
  const items = [];
  for (let i = 0; i < spec.targets; i++) items.push({ ...target, isTarget: true });
  while (items.length < spec.count) {
    let it;
    if (rng() < spec.lookalike) {
      it = rng() < 0.5
        ? { shape: target.shape, color: pick(COLOR_NAMES.filter((c) => c !== target.color), rng) }
        : { shape: pick(spec.shapes.filter((s) => s !== target.shape), rng), color: target.color };
    } else {
      it = {
        shape: pick(spec.shapes.filter((s) => s !== target.shape), rng),
        color: pick(COLOR_NAMES.filter((c) => c !== target.color), rng),
      };
    }
    items.push({ ...it, isTarget: false });
  }
  const cols = Math.ceil(Math.sqrt(spec.count * 1.6));
  const rows = Math.ceil(spec.count / cols);
  const cells = shuffle([...Array(rows * cols).keys()], rng).slice(0, items.length);
  return {
    target, rows, cols,
    items: shuffle(items, rng).map((it, i) => ({
      ...it, id: i, cell: cells[i],
      rot: it.shape === 'circle' || it.shape === 'ring' ? 0 : Math.floor(rng() * 4) * 15 - 22,
      jx: (rng() - 0.5) * 0.3, jy: (rng() - 0.5) * 0.3,
    })),
  };
}

export function judgeFind(misses, usedShowMe) {
  if (usedShowMe) return 'down';
  if (misses === 0) return 'up';
  if (misses === 1) return 'hold';
  return 'down';
}

export default function FindTarget(props) {
  const r = useRounds({ ...props, maxRounds: 5 });
  if (r.breakScreen) return r.breakScreen;
  return <FindBoard key={r.key} level={r.lvl} seed={`${props.seed}|ft|${r.round}`} onDone={r.endRound}
    label={`Board ${r.round + 1} of 5`} />;
}

function FindBoard({ level, seed, onDone, label }) {
  const board = useMemo(() => makeBoard(level, seed), [level, seed]);
  const [found, setFound] = useState(() => new Set());
  const [wrong, setWrong] = useState(null);
  const [misses, setMisses] = useState(0);
  const [showMe, setShowMe] = useState(false);
  const wrongTimer = useRef(null);
  const [ref, space] = useSpace();
  const totalTargets = board.items.filter((i) => i.isTarget).length;

  const tap = (it) => {
    if (found.has(it.id) || found.size === totalTargets) return;
    if (it.isTarget) {
      const f = new Set(found).add(it.id);
      setFound(f);
      if (f.size === totalTargets) {
        onDone(judgeFind(misses, showMe),
          `${board.items.length} symbols searched${misses ? `, ${misses} wrong ${misses === 1 ? 'tap' : 'taps'}` : ', no wrong taps'}.`);
      }
    } else {
      setMisses(misses + 1);
      setWrong(it.id);
      clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrong(null), 700);
    }
  };

  const cell = Math.floor(Math.min(Math.min(space.w, 1100) / board.cols, space.h / board.rows, 120));
  const shapeSize = Math.max(38, Math.floor(cell * 0.76));

  return (
    <>
      <div className="row" style={{ justifyContent: 'center', gap: 20 }}>
        <div className="card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span>Find every</span>
          <Shape shape={board.target.shape} color={board.target.color} size={54} />
        </div>
        <span className="prompt small">{label} · Found {found.size} of {totalTargets}</span>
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
              <button key={it.id} onClick={() => tap(it)} className="tile" aria-label={`${it.color} ${it.shape}`}
                style={{
                  position: 'absolute', width: cell, height: cell,
                  left: c * cell + it.jx * (cell - shapeSize), top: r * cell + it.jy * (cell - shapeSize),
                  background: isFound ? 'var(--good-wash)' : 'transparent',
                  border: isFound ? '3px solid var(--good)' : glow ? '3px dashed var(--purple)' : '3px solid transparent',
                  borderRadius: '50%',
                  animation: wrong === it.id ? 'nudge 0.4s ease' : undefined,
                }}>
                <Shape shape={it.shape} color={it.color} size={shapeSize} rot={it.rot} />
              </button>
            );
          })}
        </div>
      </Board>
    </>
  );
}
