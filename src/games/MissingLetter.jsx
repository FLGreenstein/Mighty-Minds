import { useEffect, useMemo, useState } from 'react';
import { loadWords, makeMissing, fitsMissing } from './wordLogic.js';
import { useRounds, LetterKeys } from './shared.jsx';

export const howTo = [
  'Each word has some letters missing. Fill in the gaps to make a real word.',
  'Tap letters on the keyboard below (or type). They fill the gaps from left to right.',
  'Any real word that fits is accepted. Stuck? Tap Show me.',
];

export function judgeMissing(clean, total, revealed) {
  if (clean === total) return 'up';
  if (revealed === 0 || clean >= total - 1) return 'hold';
  return 'down';
}

export default function MissingLetter(props) {
  const [words, setWords] = useState(null);
  useEffect(() => { loadWords().then(setWords); }, []);
  const r = useRounds({ ...props, maxRounds: 2 });
  if (!words) return <p className="prompt">Getting the words ready…</p>;
  if (r.breakScreen) return r.breakScreen;
  return <WordSet key={r.key} level={r.lvl} seed={`${props.seed}|ml|${r.round}`} words={words} onDone={r.endRound} label={`Set ${r.round + 1} of 2`} />;
}

function WordSet({ level, seed, words, onDone, label }) {
  const items = useMemo(() => makeMissing(level, seed, words, 4), [level, seed, words]);
  const [idx, setIdx] = useState(0);
  const [fill, setFill] = useState([]);
  const [tries, setTries] = useState(0);
  const [results, setResults] = useState([]); // 'clean' | 'later' | 'shown'
  const [msg, setMsg] = useState('');
  const [solved, setSolved] = useState(null);
  const item = items[idx];

  // One entry per letter position; unfilled gaps are ''.
  const guessChars = () => {
    let k = 0;
    return [...item.word].map((ch, i) => (item.pos.includes(i) ? fill[k++] || '' : ch));
  };

  const advance = (result, shownWord) => {
    const res = [...results, result];
    setResults(res);
    setSolved(shownWord);
    setTimeout(() => {
      setSolved(null);
      setFill([]);
      setTries(0);
      setMsg('');
      if (idx + 1 < items.length) setIdx(idx + 1);
      else {
        const clean = res.filter((x) => x === 'clean').length;
        const shown = res.filter((x) => x === 'shown').length;
        onDone(judgeMissing(clean, items.length, shown), `${clean} of ${items.length} on the first try${shown ? `, ${shown} shown` : ''}.`, { delay: 0 });
      }
    }, 1100);
  };

  const onLetter = (l) => {
    if (solved) return;
    const f = fill.length < item.pos.length ? [...fill, l] : fill;
    setFill(f);
    setMsg('');
    if (f.length === item.pos.length) {
      let k = 0;
      const g = [...item.word].map((ch, i) => (item.pos.includes(i) ? f[k++] : ch)).join('');
      if (fitsMissing(g, item, words.acceptSet)) advance(tries === 0 ? 'clean' : 'later', g);
      else {
        setTries(tries + 1);
        setMsg(`${g.toUpperCase()} isn't a word we know. Try again.`);
        setTimeout(() => setFill([]), 700);
      }
    }
  };

  const shown = solved ? [...solved] : guessChars();

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 22 }}>
      <p className="prompt small">{label} · Word {idx + 1} of {items.length}</p>
      <div style={{ display: 'flex', gap: 10 }}>
        {shown.map((ch, i) => {
          const gap = item.pos.includes(i);
          return (
            <div key={i} style={{
              width: 66, height: 78, borderRadius: 10, display: 'grid', placeItems: 'center',
              fontFamily: 'var(--serif)', fontSize: '2.4rem', fontWeight: 600, textTransform: 'uppercase',
              background: solved ? 'var(--good-wash)' : gap ? 'var(--purple-wash)' : '#fff',
              border: `2px ${gap && !ch ? 'dashed' : 'solid'} ${gap ? 'var(--purple)' : 'var(--line)'}`,
            }}>{ch}</div>
          );
        })}
      </div>
      <p className="prompt small" style={{ minHeight: '1.5em' }}>{msg}</p>
      <LetterKeys onLetter={onLetter} onBack={() => setFill(fill.slice(0, -1))} disabled={!!solved} />
      <button className="btn quiet" onClick={() => advance('shown', item.word)} disabled={!!solved}>Show me</button>
    </div>
  );
}
