import { useEffect, useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useRounds, LetterKeys } from './shared.jsx';
import { CATEGORIES } from './content.js';

export const howTo = [
  'You will see a category, such as Fruits or Things with wheels.',
  'Type as many things as you can think of that belong in it, pressing Enter after each one.',
  'Reach the number shown to finish, or tap I\'m finished whenever you like. There is no timer.',
];

export const targetFor = (level) => Math.min(14, 3 + Math.floor((Math.max(1, level) - 1) * 0.6));

export function normalize(w) { return w.trim().toLowerCase().replace(/\s+/g, ' '); }
export function inCategory(word, list) {
  const w = normalize(word);
  return list.find((x) => x === w || `${x}s` === w || `${x}es` === w || x === w.replace(/s$/, '')) || null;
}

export function judgeCategories(found, target, hints, gaveUp) {
  if (found >= target) return hints ? 'hold' : 'up';
  return gaveUp && found >= target / 2 ? 'hold' : 'down';
}

export default function Categories(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Round key={r.key} level={r.lvl} seed={`${props.seed}|cat|${r.round}`} onDone={r.endRound} />;
}

function Round({ level, seed, onDone }) {
  const name = useMemo(() => shuffle(Object.keys(CATEGORIES), makeRng(seed))[0], [seed]);
  const list = CATEGORIES[name];
  const target = targetFor(level);
  const [entry, setEntry] = useState('');
  const [found, setFound] = useState([]);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState('');
  const [over, setOver] = useState(false);

  const submit = () => {
    if (!entry.trim() || over) return;
    const hit = inCategory(entry, list);
    setEntry('');
    if (!hit) return setMsg(`We don't have "${entry.trim()}" on our list for ${name}. Try another.`);
    if (found.includes(hit)) return setMsg('You already have that one.');
    const f = [...found, hit];
    setFound(f);
    setMsg('');
    if (f.length === target) {
      setOver(true);
      onDone(judgeCategories(f.length, target, hints, false), `${target} ${name.toLowerCase()} named.`, { delay: 900 });
    }
  };

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Enter') submit();
      else if (e.key === ' ') { e.preventDefault(); setEntry((x) => x + ' '); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const hint = () => {
    const left = list.filter((w) => !found.includes(w));
    const w = left[Math.floor(Math.random() * left.length)];
    setHints(hints + 1);
    setMsg(`How about something starting with "${w.slice(0, 2).toUpperCase()}"?`);
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 16, width: '100%', maxWidth: 900 }}>
      <p className="prompt small">Name {target}</p>
      <h2 style={{ fontSize: '2.2rem' }}>{name}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', minHeight: 40 }}>
        {found.map((w) => <span key={w} className="pill" style={{ background: 'var(--good-wash)', textTransform: 'capitalize' }}>{w}</span>)}
        {Array.from({ length: Math.max(0, target - found.length) }).map((_, i) => (
          <span key={i} style={{ width: 80, height: 36, borderRadius: 8, border: '2px dashed var(--line)' }} />
        ))}
      </div>
      <div style={{ minWidth: 380, minHeight: 64, border: '2px solid var(--line)', borderRadius: 12, background: '#fff',
        display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: '2rem' }}>
        {entry || <span className="muted" style={{ fontSize: '1.05rem', fontFamily: 'Atkinson Hyperlegible' }}>Type a word</span>}
      </div>
      <p className="prompt small" style={{ minHeight: '1.5em' }}>{msg}</p>
      <LetterKeys onLetter={(l) => setEntry((x) => (x.length < 20 ? x + l : x))} onBack={() => setEntry((x) => x.slice(0, -1))} disabled={over} />
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn" onClick={() => setEntry((x) => x + ' ')} disabled={over}>Space</button>
        <button className="btn primary" onClick={submit} disabled={over}>Enter</button>
        <button className="btn quiet" onClick={hint} disabled={over}>Hint</button>
        <button className="btn quiet" disabled={over}
          onClick={() => { setOver(true); onDone(judgeCategories(found.length, target, hints, true), `${found.length} named. Others include ${list.filter((w) => !found.includes(w)).slice(0, 4).join(', ')}.`, { delay: 0, final: true }); }}>
          I'm finished
        </button>
      </div>
    </div>
  );
}
