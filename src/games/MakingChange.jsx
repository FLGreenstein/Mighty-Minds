import { useMemo, useState } from 'react';
import { makeChangeProblem, MONEY, fewestPieces, fmt } from './puzzleLogic.js';
import { useRounds } from './shared.jsx';

export const howTo = [
  'You are working the till. A customer buys something and pays. Give them the right change.',
  'Tap bills and coins to add them to the counter. Tap a piece on the counter to take it back. Then tap Give change.',
  'At higher levels you also need to use the fewest bills and coins possible.',
];

export function judgeChange(correct, usedFewest, needFewest, tries) {
  if (!correct) return 'down';
  if (needFewest && !usedFewest) return 'hold';
  return tries === 0 ? 'up' : 'hold';
}

export default function MakingChange(props) {
  const r = useRounds({ ...props, maxRounds: 4 });
  if (r.breakScreen) return r.breakScreen;
  return <Till key={r.key} level={r.lvl} seed={`${props.seed}|mc|${r.round}`} onDone={r.endRound} label={`Customer ${r.round + 1} of 4`} />;
}

function Piece({ m, onClick, small }) {
  const scale = small ? 0.7 : 1;
  if (m.bill) {
    return (
      <button className="tile" onClick={onClick} aria-label={m.label}
        style={{ width: 120 * scale, height: 58 * scale, borderRadius: 6, background: '#dfe9d6', borderColor: '#7a9a6a',
          fontFamily: 'var(--serif)', fontWeight: 600, fontSize: `${1.35 * scale}rem`, color: '#2f4a26' }}>{m.label}</button>
    );
  }
  const d = { 25: 70, 10: 56, 5: 62, 1: 54 }[m.c] * scale;
  return (
    <button className="tile" onClick={onClick} aria-label={m.label}
      style={{ width: d, height: d, borderRadius: '50%', background: m.c === 1 ? '#e7c3a1' : '#e6e6e6',
        borderColor: m.c === 1 ? '#a66a3f' : '#9a9a9a', fontWeight: 700, fontSize: `${0.95 * scale}rem` }}>{m.label}</button>
  );
}

function Till({ level, seed, onDone, label }) {
  const p = useMemo(() => makeChangeProblem(level, seed), [level, seed]);
  const [counter, setCounter] = useState([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState('');
  const [over, setOver] = useState(false);
  const total = counter.reduce((s, m) => s + m.c, 0);
  const pieces = MONEY.filter((m) => m.c < p.paid);

  const give = () => {
    if (over) return;
    if (total !== p.change) {
      setTries(tries + 1);
      if (tries >= 1) {
        setOver(true);
        onDone('down', `The change was ${fmt(p.change)}. You gave ${fmt(total)}.`, { delay: 1800 });
      } else setMsg(total > p.change ? `That's ${fmt(total)}, a little too much. Try again.` : `That's ${fmt(total)}, not quite enough. Try again.`);
      return;
    }
    const best = fewestPieces(p.change);
    const fewest = counter.length <= best;
    setOver(true);
    onDone(judgeChange(true, fewest, p.fewest, tries),
      `Correct: ${fmt(p.change)}${p.fewest && !fewest ? `. It can be done with ${best} pieces; you used ${counter.length}` : ''}.`, { delay: 900 });
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 18, width: '100%', maxWidth: 980 }}>
      <p className="prompt small">{label}{p.fewest ? ' · use the fewest pieces' : ''}</p>
      <div className="card" style={{ textAlign: 'center', padding: '16px 28px' }}>
        <p style={{ fontSize: '1.2rem' }}>{p.items.length > 1 ? `${cap(p.items[0])} and ${p.items[1]}` : cap(p.items[0])} come{p.items.length > 1 ? '' : 's'} to</p>
        <p style={{ fontFamily: 'var(--serif)', fontSize: '2.4rem', fontWeight: 600 }}>{fmt(p.price)}</p>
        <p style={{ fontSize: '1.2rem' }}>The customer pays with <b>{fmt(p.paid)}</b>.</p>
      </div>
      <div style={{ width: '100%', minHeight: 110, border: '2px dashed var(--line)', borderRadius: 14, padding: 12,
        display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'center', background: '#fbfaf6' }}>
        {counter.length === 0 && <span className="muted">Change counter: tap money below to add it</span>}
        {counter.map((m, i) => <Piece key={i} m={m} small onClick={() => !over && setCounter(counter.filter((_, j) => j !== i))} />)}
      </div>
      <p className="prompt" style={{ minHeight: '1.5em' }}>{msg || `On the counter: ${fmt(total)}`}</p>
      <div className="row" style={{ justifyContent: 'center', gap: 12 }}>
        {pieces.map((m) => <Piece key={m.c} m={m} onClick={() => { if (!over) { setCounter([...counter, m].sort((a, b) => b.c - a.c)); setMsg(''); } }} />)}
      </div>
      <div className="row">
        <button className="btn" onClick={() => setCounter([])} disabled={over || !counter.length}>Clear</button>
        <button className="btn primary big" onClick={give} disabled={over}>Give change</button>
      </div>
    </div>
  );
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
