import { useMemo, useState } from 'react';
import { makeRng, shuffle, pick } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { RHYMES } from './content.js';

export const howTo = [
  'You will see a word at the top. Tap every word below that rhymes with it.',
  'Rhymes are about sound, not spelling: BEAR rhymes with CHAIR and WHERE.',
  'Tap Check when you have them all.',
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { rhymes: Math.min(4, 1 + Math.floor((l - 1) / 5)), options: Math.min(12, 4 + Math.floor((l - 1) / 2)) };
}

export function judgeRhyme(missed, extra) {
  const e = missed + extra;
  return e === 0 ? 'up' : e === 1 ? 'hold' : 'down';
}

export default function RhymeTime(props) {
  const r = useRounds({ ...props, maxRounds: 4 });
  if (r.breakScreen) return r.breakScreen;
  return <Board key={r.key} level={r.lvl} seed={`${props.seed}|rh|${r.round}`} onDone={r.endRound} label={`Word ${r.round + 1} of 4`} />;
}

function Board({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const game = useMemo(() => {
    const rng = makeRng(seed);
    const group = pick(RHYMES, rng);
    const [word, ...rest] = shuffle(group, rng);
    const rhymes = rest.slice(0, spec.rhymes);
    const others = shuffle(RHYMES.filter((g) => g !== group).flat(), rng).slice(0, spec.options - rhymes.length);
    return { word, rhymes, options: shuffle([...rhymes, ...others], rng) };
  }, [seed, spec.rhymes, spec.options]);
  const [picked, setPicked] = useState(() => new Set());
  const [over, setOver] = useState(false);

  const check = () => {
    setOver(true);
    const missed = game.rhymes.filter((w) => !picked.has(w)).length;
    const extra = [...picked].filter((w) => !game.rhymes.includes(w)).length;
    onDone(judgeRhyme(missed, extra), `Rhymes with ${game.word.toUpperCase()}: ${game.rhymes.map((w) => w.toUpperCase()).join(', ')}.`, { delay: 1500 });
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 18 }}>
      <p className="prompt small">{label}</p>
      <p className="prompt">What rhymes with</p>
      <div style={{ fontFamily: 'var(--serif)', fontSize: '3.4rem', fontWeight: 600 }}>{game.word.toUpperCase()}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 170px)', gap: 10 }}>
        {game.options.map((w) => {
          const on = picked.has(w);
          const right = over && game.rhymes.includes(w);
          return (
            <button key={w} className="tile" disabled={over} aria-pressed={on}
              onClick={() => { const p = new Set(picked); if (on) p.delete(w); else p.add(w); setPicked(p); }}
              style={{ height: 62, fontSize: '1.35rem', fontWeight: 700,
                background: right ? 'var(--good-wash)' : on ? 'var(--purple-wash)' : '#fff',
                borderColor: over && on && !right ? 'var(--soft-red)' : on || right ? 'var(--purple)' : 'var(--line)' }}>{w.toUpperCase()}</button>
          );
        })}
      </div>
      <button className="btn primary big" onClick={check} disabled={over || !picked.size}>Check</button>
    </div>
  );
}
