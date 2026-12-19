import { useMemo, useState } from 'react';
import { makeRng, pick } from '../engine/random.js';
import { useRounds } from './shared.jsx';

export const howTo = [
  'A color word appears, printed in a color. Read the instruction above it.',
  '"Tap the INK color" means the color the word is printed in, not what it says. "Tap the WORD" means what the word says.',
  'At higher levels the instruction switches, so read it each time. There is no timer.',
];

const INKS = [
  { name: 'red', hex: '#c0392b' }, { name: 'blue', hex: '#2c6fb7' }, { name: 'green', hex: '#2e7d5b' },
  { name: 'purple', hex: '#6b46c1' }, { name: 'orange', hex: '#d9781b' }, { name: 'black', hex: '#1f2433' },
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { colors: l <= 5 ? 4 : l <= 12 ? 5 : 6, conflict: l <= 2 ? 0 : Math.min(0.9, 0.35 + l * 0.04), switching: l >= 9 ? Math.min(0.5, (l - 8) * 0.06) : 0, items: 10 };
}

export function judgeColor(errors) { return errors === 0 ? 'up' : errors === 1 ? 'hold' : 'down'; }

export default function ColorSays(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Run key={r.key} level={r.lvl} seed={`${props.seed}|cs|${r.round}`} onDone={r.endRound} label={`Set ${r.round + 1} of 2`} />;
}

function Run({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const items = useMemo(() => {
    const rng = makeRng(seed);
    const pal = INKS.slice(0, spec.colors);
    const out = [];
    let rule = 'ink';
    for (let i = 0; i < spec.items; i++) {
      const word = pick(pal, rng);
      const ink = rng() < spec.conflict ? pick(pal.filter((c) => c !== word), rng) : word;
      if (spec.switching && rng() < spec.switching) rule = rule === 'ink' ? 'word' : 'ink';
      out.push({ word, ink, rule });
    }
    return { out, pal };
  }, [seed, spec.colors, spec.conflict, spec.switching, spec.items]);
  const [i, setI] = useState(0);
  const [errors, setErrors] = useState(0);
  const [flash, setFlash] = useState(null);
  const it = items.out[i];

  const answer = (c) => {
    if (flash) return;
    const right = c === (it.rule === 'ink' ? it.ink : it.word).name;
    const e = errors + (right ? 0 : 1);
    setErrors(e);
    setFlash(right ? 'right' : 'wrong');
    setTimeout(() => {
      setFlash(null);
      if (i + 1 < items.out.length) setI(i + 1);
      else onDone(judgeColor(e), `${items.out.length - e} of ${items.out.length} correct.`, { delay: 0 });
    }, right ? 350 : 900);
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 22 }}>
      <p className="prompt small">{label} · {i + 1} of {items.out.length}</p>
      <div className="pill" style={{ fontSize: '1.3rem', padding: '10px 20px', background: it.rule === 'ink' ? 'var(--purple-wash)' : '#f6ecd0' }}>
        Tap the {it.rule === 'ink' ? 'INK color' : 'WORD'}
      </div>
      <div style={{ fontFamily: 'var(--serif)', fontSize: '5rem', fontWeight: 600, color: it.ink.hex, letterSpacing: '0.04em',
        minHeight: '1.3em', outline: flash === 'wrong' ? '4px solid var(--soft-red)' : 'none', borderRadius: 12, padding: '0 20px' }}>
        {it.word.name.toUpperCase()}
      </div>
      <div className="row" style={{ justifyContent: 'center', maxWidth: 760 }}>
        {items.pal.map((c) => (
          <button key={c.name} className="btn big" onClick={() => answer(c.name)} style={{ minWidth: 150, borderColor: 'var(--ink)', color: 'var(--ink)' }}>
            <span style={{ width: 22, height: 22, borderRadius: 6, background: c.hex, display: 'inline-block' }} />
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
