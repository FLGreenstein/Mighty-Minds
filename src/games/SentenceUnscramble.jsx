import { useMemo, useState } from 'react';
import { makeRng, shuffle, pick } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { SAYINGS } from './content.js';

export const howTo = [
  'The words of a well-known saying have been mixed up.',
  'Tap the words in the right order to put the saying back together.',
  'If you tap the wrong word, it simply stays put. Try another.',
];

export function maxWordsFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return l <= 3 ? 4 : l <= 7 ? 5 : l <= 11 ? 6 : l <= 15 ? 7 : 12;
}

export const judgeSentence = (errors) => (errors === 0 ? 'up' : errors <= 2 ? 'hold' : 'down');

export default function SentenceUnscramble(props) {
  const r = useRounds({ ...props, maxRounds: 3 });
  if (r.breakScreen) return r.breakScreen;
  return <Board key={r.key} level={r.lvl} seed={`${props.seed}|su|${r.round}`} onDone={r.endRound} label={`Saying ${r.round + 1} of 3`} />;
}

function Board({ level, seed, onDone, label }) {
  const { words, tiles } = useMemo(() => {
    const rng = makeRng(seed);
    const max = maxWordsFor(level);
    const pool = SAYINGS.filter((s) => s.split(' ').length <= max);
    const fitting = pool.length ? pool : SAYINGS;
    const s = pick(fitting, rng);
    const w = s.split(' ');
    let t = shuffle(w.map((x, i) => ({ x, i })), rng);
    if (t.every((o, k) => o.i === k)) t = t.reverse();
    return { words: w, tiles: t };
  }, [level, seed]);
  const [placed, setPlaced] = useState([]);
  const [errors, setErrors] = useState(0);
  const [wrong, setWrong] = useState(null);

  const tap = (tile) => {
    if (placed.includes(tile.i)) return;
    const want = words[placed.length];
    if (tile.x.toLowerCase() === want.toLowerCase()) {
      // Repeated words: use whichever copy is tapped.
      const p = [...placed, tile.i];
      setPlaced(p);
      if (p.length === words.length) onDone(judgeSentence(errors), `"${words.join(' ')}."`, { delay: 900 });
    } else {
      setErrors(errors + 1);
      setWrong(tile.i);
      setTimeout(() => setWrong(null), 500);
    }
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 22, maxWidth: 1000 }}>
      <p className="prompt small">{label} · {words.length} words</p>
      <div style={{ minHeight: 70, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', alignItems: 'center',
        borderBottom: '2px solid var(--line)', padding: '10px 20px', minWidth: 600 }}>
        {placed.length === 0 && <span className="muted">Tap the first word</span>}
        {placed.map((i, k) => <span key={k} style={{ fontFamily: 'var(--serif)', fontSize: '1.9rem', fontWeight: 600 }}>{k === 0 ? words[k] : words[k].toLowerCase()}</span>)}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        {tiles.map((t) => (
          <button key={t.i} className="tile" onClick={() => tap(t)} disabled={placed.includes(t.i)}
            style={{ padding: '0 22px', height: 62, fontSize: '1.45rem', fontWeight: 700, opacity: placed.includes(t.i) ? 0.25 : 1,
              borderColor: wrong === t.i ? 'var(--soft-red)' : 'var(--line)', animation: wrong === t.i ? 'nudge 0.4s' : undefined }}>
            {t.x.toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
