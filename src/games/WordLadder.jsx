import { useEffect, useMemo, useState } from 'react';
import { loadWords, makeLadder, ladderHint } from './wordLogic.js';
import { useRounds, LetterKeys } from './shared.jsx';

export const howTo = [
  'Climb from the top word to the bottom word by changing one letter at a time. Every step must be a real word.',
  'Tap a letter in your word to choose it, then tap a new letter on the keyboard. Tap Add step when it is right.',
  'Example: CAT → COT → DOT → DOG. Tap Hint if you get stuck.',
];

export function judgeLadder(steps, best, hints, gaveUp) {
  if (gaveUp) return 'down';
  if (hints === 0 && steps <= best + 1) return 'up';
  return 'hold';
}

export default function WordLadder(props) {
  const [words, setWords] = useState(null);
  useEffect(() => { loadWords().then(setWords); }, []);
  const r = useRounds({ ...props, maxRounds: 2 });
  if (!words) return <p className="prompt">Getting the words ready…</p>;
  if (r.breakScreen) return r.breakScreen;
  return <Ladder key={r.key} level={r.lvl} seed={`${props.seed}|wl|${r.round}`} words={words} onDone={r.endRound} />;
}

function Ladder({ level, seed, words, onDone }) {
  const puzzle = useMemo(() => makeLadder(level, seed, words), [level, seed, words]);
  const nodes = useMemo(() => new Set(words.acceptList.filter((w) => w.length === puzzle.len)), [words, puzzle.len]);
  const [chain, setChain] = useState([puzzle.start]);
  const [draft, setDraft] = useState(puzzle.start);
  const [pos, setPos] = useState(0);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState('');
  const [over, setOver] = useState(false);
  const current = chain[chain.length - 1];

  const diff = (a, b) => [...a].filter((c, i) => c !== b[i]).length;

  const add = () => {
    if (over) return;
    if (draft === current) return setMsg('Change one letter first.');
    if (diff(draft, current) !== 1) return setMsg('Change only one letter at a time.');
    if (!nodes.has(draft)) return setMsg(`${draft.toUpperCase()} isn't a word we know.`);
    if (chain.includes(draft)) return setMsg('You already used that word.');
    const c = [...chain, draft];
    setChain(c);
    setMsg('');
    if (draft === puzzle.end) {
      setOver(true);
      const steps = c.length - 1;
      onDone(judgeLadder(steps, puzzle.steps, hints, false), `Solved in ${steps} steps. The shortest way takes ${puzzle.steps}.`);
    }
  };

  useEffect(() => {
    const k = (e) => { if (e.key === 'Enter') add(); if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 1)); if (e.key === 'ArrowRight') setPos((p) => Math.min(puzzle.len - 1, p + 1)); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const onLetter = (l) => {
    if (over) return;
    setDraft(draft.slice(0, pos) + l + draft.slice(pos + 1));
    setMsg('');
  };

  const hint = () => {
    const h = ladderHint(current, puzzle.end, nodes);
    if (!h) return setMsg('Try stepping back: tap Undo.');
    setHints(hints + 1);
    const i = [...h].findIndex((c, j) => c !== current[j]);
    setPos(i);
    setDraft(current);
    setMsg(`Try changing letter ${i + 1}.`);
  };

  const undo = () => {
    if (chain.length < 2 || over) return;
    const c = chain.slice(0, -1);
    setChain(c);
    setDraft(c[c.length - 1]);
  };

  const Word = ({ w, tone }) => (
    <div style={{ display: 'flex', gap: 6 }}>
      {[...w].map((ch, i) => (
        <div key={i} style={{ width: 52, height: 56, borderRadius: 8, display: 'grid', placeItems: 'center',
          fontFamily: 'var(--serif)', fontSize: '1.8rem', fontWeight: 600, textTransform: 'uppercase',
          background: tone === 'end' ? 'var(--gold)' : tone === 'done' ? 'var(--good-wash)' : '#fff', border: '1px solid var(--line)' }}>{ch}</div>
      ))}
    </div>
  );

  return (
    <div className="row" style={{ gap: 40, alignItems: 'flex-start', justifyContent: 'center', width: '100%' }}>
      <div className="stack" style={{ alignItems: 'center', gap: 8 }}>
        {chain.map((w, i) => <Word key={i} w={w} tone={over && w === puzzle.end ? 'done' : undefined} />)}
        {!over && <div style={{ color: 'var(--muted)', fontSize: '1.4rem' }}>⋮</div>}
        {!over && <Word w={puzzle.end} tone="end" />}
        <span className="muted" style={{ fontSize: '0.9rem' }}>Shortest: {puzzle.steps} steps · You: {chain.length - 1}</span>
      </div>
      <div className="stack" style={{ alignItems: 'center', gap: 16 }}>
        <p className="prompt">Change one letter of <b>{current.toUpperCase()}</b></p>
        <div style={{ display: 'flex', gap: 8 }}>
          {[...draft].map((ch, i) => (
            <button key={i} className="tile" onClick={() => setPos(i)} aria-label={`Letter ${i + 1}: ${ch}`}
              style={{ width: 70, height: 80, fontFamily: 'var(--serif)', fontSize: '2.4rem', fontWeight: 600, textTransform: 'uppercase',
                borderColor: i === pos ? 'var(--purple)' : 'var(--line)', borderWidth: i === pos ? 4 : 2,
                background: ch !== current[i] ? 'var(--purple-wash)' : '#fff' }}>{ch}</button>
          ))}
        </div>
        <p className="prompt small" style={{ minHeight: '1.5em' }}>{msg}</p>
        <LetterKeys onLetter={onLetter} disabled={over} />
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn" onClick={undo} disabled={chain.length < 2 || over}>Undo</button>
          <button className="btn quiet" onClick={hint} disabled={over}>Hint</button>
          <button className="btn primary" onClick={add} disabled={over}>Add step</button>
        </div>
        <button className="btn quiet" disabled={over}
          onClick={() => { setOver(true); onDone('down', `One way: ${pathTo(current, puzzle.end, nodes).map((w) => w.toUpperCase()).join(' → ')}.`, { delay: 0, final: true }); }}>
          I'm stuck
        </button>
      </div>
    </div>
  );
}

function pathTo(from, end, set) {
  const out = [from];
  let w = from;
  for (let i = 0; i < 12 && w !== end; i++) {
    w = ladderHint(w, end, set);
    if (!w) break;
    out.push(w);
  }
  return out;
}
