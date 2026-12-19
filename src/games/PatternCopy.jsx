import { useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';

export const howTo = [
  'A pattern of colored squares appears. Study it, then tap I\'ve got it.',
  'The grid empties. Tap squares to rebuild the pattern. At higher levels there are two colors: tap a square again to change its color, and once more to clear it.',
  'Tap Check when you are done.',
];

const INK = ['#5a46b8', '#d9a21b'];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  const size = l <= 3 ? 3 : l <= 8 ? 4 : l <= 14 ? 5 : 6;
  const cells = Math.min(Math.round(3 + (l - 1) * 0.75), Math.floor(size * size * 0.5));
  return { size, cells, colors: l >= 10 ? 2 : 1 };
}

export function judgePattern(target, entered) {
  let wrong = 0;
  for (let i = 0; i < target.length; i++) if ((target[i] || 0) !== (entered[i] || 0)) wrong++;
  return wrong === 0 ? 'up' : wrong <= 1 ? 'hold' : 'down';
}

export default function PatternCopy(props) {
  const r = useRounds({ ...props, maxRounds: 4 });
  if (r.breakScreen) return r.breakScreen;
  return <Grid key={r.key} level={r.lvl} seed={`${props.seed}|pc|${r.round}`} onDone={r.endRound} label={`Pattern ${r.round + 1} of 4`} />;
}

function Grid({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const target = useMemo(() => {
    const rng = makeRng(seed);
    const t = Array(spec.size * spec.size).fill(0);
    for (const i of shuffle([...t.keys()], rng).slice(0, spec.cells)) t[i] = spec.colors === 2 ? 1 + Math.floor(rng() * 2) : 1;
    return t;
  }, [seed, spec.size, spec.cells, spec.colors]);
  const [mode, setMode] = useState('study');
  const [entered, setEntered] = useState(() => Array(target.length).fill(0));

  const tap = (i) => {
    if (mode !== 'recall') return;
    const e = [...entered];
    e[i] = (e[i] + 1) % (spec.colors + 1);
    setEntered(e);
  };

  const check = () => {
    setMode('over');
    const o = judgePattern(target, entered);
    let wrong = 0;
    target.forEach((v, i) => { if (v !== entered[i]) wrong++; });
    onDone(o, wrong ? `${wrong} ${wrong === 1 ? 'square was' : 'squares were'} different.` : `All ${spec.cells} squares in the right place.`, { delay: 1500 });
  };

  const cell = Math.min(90, Math.floor(400 / spec.size));
  const show = mode === 'study' ? target : entered;

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 18 }}>
      <p className="prompt">{mode === 'study' ? 'Remember this pattern.' : mode === 'recall' ? 'Now rebuild it.' : 'Here is how you did:'}</p>
      <p className="prompt small">{label} · {spec.cells} squares{spec.colors === 2 ? ' · two colors' : ''}</p>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${spec.size}, ${cell}px)`, gap: 6, padding: 8,
        background: 'var(--line)', borderRadius: 12 }}>
        {show.map((v, i) => {
          const miss = mode === 'over' && target[i] !== entered[i];
          return (
            <button key={i} className="tile" onClick={() => tap(i)} aria-label={`Square ${i + 1}${v ? ' filled' : ''}`}
              style={{
                width: cell, height: cell, borderRadius: 8,
                background: v ? INK[v - 1] : '#fff',
                borderColor: miss ? 'var(--soft-red)' : v ? INK[v - 1] : '#fff',
                borderWidth: miss ? 4 : 2,
                cursor: mode === 'recall' ? 'pointer' : 'default',
              }} />
          );
        })}
      </div>
      {mode === 'study' && <button className="btn primary big" onClick={() => setMode('recall')} autoFocus>I've got it</button>}
      {mode === 'recall' && <button className="btn primary big" onClick={check}>Check</button>}
      {mode === 'over' && (
        <div className="row" style={{ gap: 18 }}>
          <span className="muted">The original:</span>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${spec.size}, 22px)`, gap: 2 }}>
            {target.map((v, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 3, background: v ? INK[v - 1] : '#e8e4da' }} />)}
          </div>
        </div>
      )}
    </div>
  );
}
