import { useCallback, useEffect, useMemo, useState } from 'react';
import { makePuzzle, prepareWords, judgeWords } from './wordLogic.js';
import { shuffle } from '../engine/random.js';

export const howTo = [
  'Tap letters to spell a word, then tap Check. You can also type on a keyboard and press Enter.',
  'Words need 3 or more letters, and each letter can be used once per word.',
  'Find the number of words shown to finish. Stuck? Tap Hint, or tap I\'m finished at any time.',
];

let wordsPromise = null;
const loadWords = () => (wordsPromise ||= import('../data/words.json').then((m) => prepareWords(m.default)));

export default function WordBuilder({ level, onRound, onFinish, seed }) {
  const [words, setWords] = useState(null);
  useEffect(() => { loadWords().then(setWords); }, []);
  if (!words) return <p className="prompt">Getting the letters ready…</p>;
  return <Puzzle level={level} words={words} onRound={onRound} onFinish={onFinish} seed={seed} />;
}

function Puzzle({ level, words, onRound, onFinish, seed }) {
  const puzzle = useMemo(() => makePuzzle(level, `${seed}|wb`, words), [level, seed, words]);
  const [letters, setLetters] = useState(puzzle.letters);
  const [picked, setPicked] = useState([]); // indexes into letters
  const [found, setFound] = useState([]);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(null);
  const [note, setNote] = useState({ text: `Find ${puzzle.target} words.`, tone: 'muted' });
  const [reported, setReported] = useState(false);

  const current = picked.map((i) => letters[i]).join('');

  const check = useCallback(() => {
    const w = current;
    if (w.length < 3) return setNote({ text: 'Words need at least 3 letters.', tone: 'muted' });
    if (found.includes(w)) {
      setPicked([]);
      return setNote({ text: `You already found ${w.toUpperCase()}.`, tone: 'muted' });
    }
    if (!words.acceptSet.has(w)) {
      setPicked([]);
      return setNote({ text: `${w.toUpperCase()} isn't in our word list. Try another.`, tone: 'muted' });
    }
    const next = [...found, w];
    setFound(next);
    setPicked([]);
    setHinted(null);
    if (next.length === puzzle.target && !reported) {
      setReported(true);
      onRound(judgeWords({ found: next.length, target: puzzle.target, hints }));
      setNote({ text: `That's ${puzzle.target}! You can keep going or finish.`, tone: 'good' });
    } else {
      setNote({ text: `${w.toUpperCase()}: nice!`, tone: 'good' });
    }
  }, [current, found, words, puzzle, reported, hints, onRound]);

  const tapLetter = (i) => { if (!picked.includes(i)) setPicked([...picked, i]); };
  const back = () => setPicked(picked.slice(0, -1));

  // Keyboard support.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); check(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); back(); return; }
      const ch = e.key.toLowerCase();
      if (/^[a-z]$/.test(ch)) {
        const i = letters.findIndex((l, idx) => l === ch && !picked.includes(idx));
        if (i >= 0) setPicked((p) => [...p, i]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const hint = () => {
    const left = puzzle.all.filter((w) => !found.includes(w));
    if (!left.length) return;
    const w = left[0];
    setHints(hints + 1);
    setHinted(w);
    setNote({ text: `Try a ${w.length}-letter word that starts with ${w.slice(0, 2).toUpperCase()}…`, tone: 'muted' });
  };

  const finish = () => {
    if (!reported) onRound(judgeWords({ found: found.length, target: puzzle.target, hints, gaveUp: true }));
    onFinish({ rounds: 1 });
  };

  const reached = found.length >= puzzle.target;
  const tileSize = letters.length >= 9 ? 62 : letters.length >= 7 ? 72 : 84;

  return (
    <div style={{ width: '100%', maxWidth: 980, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 24, alignItems: 'start' }}
      className="wb">
      <div className="stack" style={{ alignItems: 'center', gap: 20 }}>
        <p className="prompt" style={{ color: note.tone === 'good' ? 'var(--good)' : 'var(--muted)', minHeight: '1.8em' }}>
          {note.text}
        </p>
        <div aria-live="polite" style={{
          minHeight: 84, minWidth: 320, padding: '0 20px', borderRadius: 18, border: '3px solid var(--purple-soft)',
          background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.4rem', fontWeight: 600, letterSpacing: '0.12em',
        }}>
          {current.toUpperCase() || <span className="muted" style={{ fontSize: '1.1rem', letterSpacing: 0, fontWeight: 400 }}>Tap letters below</span>}
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: 10, flexWrap: 'nowrap' }}>
          {letters.map((l, i) => (
            <button key={i} className="tile" onClick={() => tapLetter(i)} disabled={picked.includes(i)}
              aria-label={`Letter ${l.toUpperCase()}`}
              style={{
                width: tileSize, height: tileSize, fontSize: tileSize > 70 ? '2.2rem' : '1.8rem', fontWeight: 600,
                background: picked.includes(i) ? 'var(--purple-wash)' : 'var(--gold)',
                borderColor: picked.includes(i) ? 'var(--line)' : 'var(--gold-dark)',
                color: picked.includes(i) ? 'var(--muted)' : 'var(--ink)',
                opacity: picked.includes(i) ? 0.5 : 1,
              }}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn" onClick={back} disabled={!picked.length}>Undo letter</button>
          <button className="btn" onClick={() => setPicked([])} disabled={!picked.length}>Clear</button>
          <button className="btn" onClick={() => { setLetters(shuffle(letters)); setPicked([]); }}>Mix letters</button>
          <button className="btn primary" onClick={check} disabled={current.length < 3}>Check</button>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn quiet" onClick={hint}>Hint</button>
          <button className={reached ? 'btn primary big' : 'btn quiet'} onClick={finish}>
            {reached ? 'Finish' : "I'm finished"}
          </button>
        </div>
      </div>
      <div className="card" style={{ padding: 18 }}>
        <b style={{ fontSize: '1.1rem' }}>Words found: {found.length} of {puzzle.target}</b>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {found.map((w) => (
            <span key={w} style={{ padding: '6px 12px', borderRadius: 12, background: 'var(--good-wash)', fontWeight: 500 }}>
              {w.toUpperCase()}
            </span>
          ))}
          {Array.from({ length: Math.max(0, puzzle.target - found.length) }).map((_, i) => (
            <span key={`e${i}`} style={{ width: 70, height: 36, borderRadius: 12, border: '2px dashed var(--line)' }} />
          ))}
        </div>
        {hinted && <p className="muted" style={{ marginTop: 12, fontSize: '0.95rem' }}>Hint: {hinted.slice(0, 2).toUpperCase()}{'_ '.repeat(hinted.length - 2)}</p>}
      </div>
    </div>
  );
}
