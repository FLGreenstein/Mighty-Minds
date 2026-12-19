import { useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { SYNONYMS } from './content.js';

export const howTo = [
  'Match each word on the left with the word on the right that means the same thing.',
  'Tap a word on the left, then its partner on the right.',
  'Words get less common as levels go up.',
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  const pairs = Math.min(8, 3 + Math.floor((l - 1) / 3));
  const hi = Math.min(SYNONYMS.length, 18 + l * 2);
  const lo = Math.max(0, hi - 30);
  return { pairs, lo, hi };
}

export const judgeMatch = (errors) => (errors === 0 ? 'up' : errors <= 1 ? 'hold' : 'down');

export default function SynonymMatch(props) {
  const r = useRounds({ ...props, maxRounds: 3 });
  if (r.breakScreen) return r.breakScreen;
  return <Board key={r.key} level={r.lvl} seed={`${props.seed}|syn|${r.round}`} onDone={r.endRound} label={`Set ${r.round + 1} of 3`} />;
}

function Board({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const { left, right } = useMemo(() => {
    const rng = makeRng(seed);
    const chosen = shuffle(SYNONYMS.slice(spec.lo, spec.hi), rng).slice(0, spec.pairs).map((p) => (rng() < 0.5 ? p : [p[1], p[0]]));
    return { left: chosen.map((p) => p[0]), right: shuffle(chosen.map((p) => p[1]), rng), pairs: chosen };
  }, [seed, spec.lo, spec.hi, spec.pairs]);
  const partner = useMemo(() => {
    const m = {};
    for (const [a, b] of SYNONYMS) { m[`${a}|${b}`] = true; m[`${b}|${a}`] = true; }
    return m;
  }, []);
  const [sel, setSel] = useState(null);
  const [matched, setMatched] = useState({});
  const [errors, setErrors] = useState(0);
  const [wrong, setWrong] = useState(null);

  const pickRight = (w) => {
    if (!sel || Object.values(matched).includes(w)) return;
    if (partner[`${sel}|${w}`]) {
      const m = { ...matched, [sel]: w };
      setMatched(m);
      setSel(null);
      if (Object.keys(m).length === left.length) onDone(judgeMatch(errors), `${left.length} pairs matched${errors ? `, ${errors} wrong ${errors === 1 ? 'try' : 'tries'}` : ' without a slip'}.`);
    } else {
      setErrors(errors + 1);
      setWrong(w);
      setTimeout(() => setWrong(null), 600);
    }
  };

  const btn = (w, side) => {
    const done = side === 'l' ? !!matched[w] : Object.values(matched).includes(w);
    const active = side === 'l' && sel === w;
    return (
      <button key={w} className="tile" disabled={done}
        onClick={() => (side === 'l' ? setSel(w) : pickRight(w))}
        style={{ width: 230, height: 58, fontSize: '1.25rem', fontWeight: 700,
          background: done ? 'var(--good-wash)' : active ? '#f3dfa2' : '#fff',
          borderColor: wrong === w ? 'var(--soft-red)' : active ? 'var(--gold-dark)' : 'var(--line)',
          animation: wrong === w ? 'nudge 0.4s' : undefined, opacity: done ? 0.7 : 1 }}>{w}</button>
    );
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 16 }}>
      <p className="prompt">{sel ? <>Which word means the same as <b>{sel}</b>?</> : 'Tap a word on the left.'}</p>
      <p className="prompt small">{label}</p>
      <div className="row" style={{ gap: 60, alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <div className="stack" style={{ gap: 10 }}>{left.map((w) => btn(w, 'l'))}</div>
        <div className="stack" style={{ gap: 10 }}>{right.map((w) => btn(w, 'r'))}</div>
      </div>
    </div>
  );
}
