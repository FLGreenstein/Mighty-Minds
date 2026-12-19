import { useMemo, useState } from 'react';
import { makeRng, pick } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { Shape, SHAPES, COLOR_NAMES, COLORS } from './symbols.jsx';

export const howTo = [
  'Every symbol on the board is the same, except one.',
  'Find the one that is different and tap it. Early on it is a different shape. Later it may be a slightly different color, size or angle.',
  'There is no timer.',
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  const size = Math.min(9, 3 + Math.floor((l - 1) / 3));
  const kind = l <= 4 ? 'shape' : l <= 9 ? 'color' : l <= 14 ? 'size' : 'angle';
  const strength = Math.max(0.25, 1 - ((l - 1) % 5) * 0.18); // smaller difference within each band
  return { size, kind, strength };
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('')}`;
}

export function judgeOdd(wrong) { return wrong === 0 ? 'up' : wrong === 1 ? 'hold' : 'down'; }

export default function OddOneOut(props) {
  const r = useRounds({ ...props, maxRounds: 6 });
  if (r.breakScreen) return r.breakScreen;
  return <Grid key={r.key} level={r.lvl} seed={`${props.seed}|oo|${r.round}`} onDone={r.endRound} label={`Board ${r.round + 1} of 6`} />;
}

function Grid({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const board = useMemo(() => {
    const rng = makeRng(seed);
    const shape = pick(SHAPES.filter((s) => !['circle', 'ring'].includes(s) || spec.kind !== 'angle'), rng);
    const color = pick(COLOR_NAMES, rng);
    const odd = Math.floor(rng() * spec.size * spec.size);
    const base = { shape, color: COLORS[color], scale: 1, rot: 0 };
    let diff = { ...base };
    if (spec.kind === 'shape') diff.shape = pick(SHAPES.filter((s) => s !== shape), rng);
    if (spec.kind === 'color') diff.color = shade(COLORS[color], (rng() < 0.5 ? -1 : 1) * 0.28 * spec.strength + 0.04);
    if (spec.kind === 'size') diff.scale = 1 - 0.3 * spec.strength - 0.05;
    if (spec.kind === 'angle') diff.rot = (rng() < 0.5 ? -1 : 1) * (12 + 30 * spec.strength);
    return { base, diff, odd };
  }, [seed, spec.kind, spec.size, spec.strength]);
  const [wrong, setWrong] = useState(0);
  const [missed, setMissed] = useState(new Set());
  const [done, setDone] = useState(false);

  const tap = (i) => {
    if (done || missed.has(i)) return;
    if (i === board.odd) {
      setDone(true);
      onDone(judgeOdd(wrong), wrong ? `Found it after ${wrong} wrong ${wrong === 1 ? 'tap' : 'taps'}.` : 'Found it on the first tap.');
    } else {
      setWrong(wrong + 1);
      setMissed(new Set(missed).add(i));
    }
  };

  const cell = Math.min(100, Math.floor(560 / spec.size));
  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 16 }}>
      <p className="prompt">Which one is different?</p>
      <p className="prompt small">{label} · {spec.size * spec.size} symbols</p>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${spec.size}, ${cell}px)`, gap: 4 }}>
        {Array.from({ length: spec.size * spec.size }).map((_, i) => {
          const s = i === board.odd ? board.diff : board.base;
          return (
            <button key={i} className="tile" onClick={() => tap(i)} aria-label={`Symbol ${i + 1}`}
              style={{ width: cell, height: cell, border: 'none', background: done && i === board.odd ? 'var(--good-wash)' : 'transparent',
                opacity: missed.has(i) ? 0.3 : 1 }}>
              <Shape shape={s.shape} color={s.color} size={cell * 0.78} rot={s.rot} scale={s.scale} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
