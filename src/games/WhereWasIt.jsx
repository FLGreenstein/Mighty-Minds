import { useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { Shape, DECK } from './symbols.jsx';

export const howTo = [
  'Some objects are placed on the shelves. Look at where each one is, then tap I\'ve got it.',
  'The objects are hidden. You will be shown one object at a time: tap the spot where it was.',
  'There is no timer.',
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  const [rows, cols] = l <= 4 ? [2, 3] : l <= 9 ? [3, 4] : l <= 14 ? [4, 5] : [5, 6];
  return { rows, cols, items: Math.min(rows * cols - 2, 3 + Math.floor((l - 1) * 0.55)), ask: Math.min(6, 2 + Math.floor((l - 1) / 4)) };
}

export const judgeWhere = (wrong) => (wrong === 0 ? 'up' : wrong === 1 ? 'hold' : 'down');

export default function WhereWasIt(props) {
  const r = useRounds({ ...props, maxRounds: 3 });
  if (r.breakScreen) return r.breakScreen;
  return <Shelf key={r.key} level={r.lvl} seed={`${props.seed}|ww|${r.round}`} onDone={r.endRound} label={`Shelf ${r.round + 1} of 3`} />;
}

function Shelf({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const game = useMemo(() => {
    const rng = makeRng(seed);
    const objs = shuffle(DECK.slice(0, 24), rng).slice(0, spec.items);
    const cells = shuffle([...Array(spec.rows * spec.cols).keys()], rng).slice(0, spec.items);
    const placed = objs.map((o, i) => ({ ...o, cell: cells[i] }));
    return { placed, asks: shuffle(placed, rng).slice(0, Math.min(spec.ask, placed.length)) };
  }, [seed, spec.items, spec.rows, spec.cols, spec.ask]);
  const [mode, setMode] = useState('study');
  const [qi, setQi] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [tapped, setTapped] = useState(null);

  const q = game.asks[qi];
  const tap = (cell) => {
    if (mode !== 'ask' || tapped !== null) return;
    setTapped(cell);
    const w = wrong + (cell === q.cell ? 0 : 1);
    setWrong(w);
    setTimeout(() => {
      setTapped(null);
      if (qi + 1 < game.asks.length) setQi(qi + 1);
      else onDone(judgeWhere(w), `${game.asks.length - w} of ${game.asks.length} found in the right spot.`, { delay: 0 });
    }, cell === q.cell ? 600 : 1400);
  };

  const size = Math.min(120, Math.floor(560 / spec.cols));
  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 16 }}>
      <p className="prompt small">{label} · {spec.items} objects</p>
      {mode === 'study' ? <p className="prompt">Remember where everything is.</p> : (
        <div className="row"><span className="prompt">Where was this?</span><Shape shape={q.shape} color={q.color} size={58} /></div>
      )}
      <div style={{ background: '#8a6a4a', padding: 10, borderRadius: 10, display: 'grid', gap: 0,
        gridTemplateColumns: `repeat(${spec.cols}, ${size}px)` }}>
        {[...Array(spec.rows * spec.cols).keys()].map((cell) => {
          const obj = game.placed.find((p) => p.cell === cell);
          const reveal = mode === 'study' || (tapped !== null && cell === q.cell);
          return (
            <button key={cell} onClick={() => tap(cell)} aria-label={`Shelf spot ${cell + 1}`}
              style={{ width: size, height: size, border: 'none', borderBottom: '8px solid #6b4f35', cursor: mode === 'ask' ? 'pointer' : 'default',
                background: tapped === cell ? (cell === q.cell ? '#d7ecd9' : '#f3d4cc') : '#f4ecdf', display: 'grid', placeItems: 'center', padding: 0 }}>
              {obj && reveal && <Shape shape={obj.shape} color={obj.color} size={size * 0.6} />}
            </button>
          );
        })}
      </div>
      {mode === 'study' && <button className="btn primary big" onClick={() => setMode('ask')} autoFocus>I've got it</button>}
    </div>
  );
}
