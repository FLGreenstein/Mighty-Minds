import { useEffect, useMemo, useState } from 'react';
import { loadWords, makeHive, hiveScore, hiveRank, HIVE_RANKS } from './wordLogic.js';
import { shuffle } from '../engine/random.js';
import { useApp } from '../state.jsx';

export const howTo = [
  'Today\'s Letter Hive is the same puzzle for everyone, so you can compare with family and friends.',
  'Make words of 4 or more letters. Every word must use the center letter. Letters can be used more than once.',
  'Four-letter words score 1 point; longer words score 1 point per letter. A word that uses all seven letters earns 7 bonus points. Your progress is saved, so you can come back to it all day.',
];

export default function LetterHive({ onFinish }) {
  const [words, setWords] = useState(null);
  useEffect(() => { loadWords().then(setWords); }, []);
  if (!words) return <p className="prompt">Getting today's hive ready…</p>;
  return <Hive words={words} onFinish={onFinish} />;
}

function Hive({ words, onFinish }) {
  const { date, data, update } = useApp();
  const hive = useMemo(() => makeHive(date, words), [date, words]);
  const found = data.hive?.[date] || [];
  const [outer, setOuter] = useState(hive.outer);
  const [entry, setEntry] = useState('');
  const [note, setNote] = useState({ text: 'Make a word using the center letter.', tone: 'muted' });
  const [copied, setCopied] = useState(false);

  const score = found.reduce((s, w) => s + hiveScore(w, hive.letters), 0);
  const rank = hiveRank(score, hive.max);
  const rankIndex = HIVE_RANKS.findIndex(([n]) => n === rank);

  const submit = () => {
    const w = entry;
    setEntry('');
    if (w.length < 4) return setNote({ text: 'Too short. Words need 4 or more letters.', tone: 'muted' });
    if (!w.includes(hive.center)) return setNote({ text: `Missing the center letter, ${hive.center.toUpperCase()}.`, tone: 'muted' });
    if (found.includes(w)) return setNote({ text: 'Already found.', tone: 'muted' });
    if (!hive.words.includes(w)) return setNote({ text: `${w.toUpperCase()} isn't in today's word list.`, tone: 'muted' });
    update((d) => { d.hive = { ...(d.hive || {}), [date]: [...found, w] }; });
    const pts = hiveScore(w, hive.letters);
    setNote({ text: pts >= 14 ? `Pangram! ${w.toUpperCase()} +${pts}` : `${w.toUpperCase()} +${pts}`, tone: 'good' });
  };

  useEffect(() => {
    const k = (e) => {
      const ch = e.key.toLowerCase();
      if (e.key === 'Enter') submit();
      else if (e.key === 'Backspace') setEntry((x) => x.slice(0, -1));
      else if (hive.letters.includes(ch)) setEntry((x) => (x.length < 15 ? x + ch : x));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const share = async () => {
    const day = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const text = `Mighty Minds Letter Hive, ${day}\n${rank}: ${score} points, ${found.length} words`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); setCopied(true); }
    } catch { /* cancelled */ }
  };

  // Honeycomb: center plus six around it.
  const R = 52;
  const hex = (cx, cy) => {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      pts.push(`${cx + R * Math.cos(a)},${cy + R * Math.sin(a)}`);
    }
    return pts.join(' ');
  };
  const cells = [{ l: hive.center, x: 0, y: 0, center: true }, ...outer.map((l, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return { l, x: Math.cos(a) * R * 1.78, y: Math.sin(a) * R * 1.78 };
  })];

  return (
    <div className="hivewrap" style={{ width: '100%', maxWidth: 1040, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 28, alignItems: 'start' }}>
      <div className="stack" style={{ alignItems: 'center', gap: 14 }}>
        <p className="prompt" style={{ color: note.tone === 'good' ? 'var(--good)' : 'var(--muted)', minHeight: '1.6em' }}>{note.text}</p>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '2.3rem', fontWeight: 600, letterSpacing: '0.1em', minHeight: '1.4em', textTransform: 'uppercase' }}>
          {entry ? [...entry].map((c, i) => <span key={i} style={{ color: c === hive.center ? 'var(--gold-dark)' : 'var(--ink)' }}>{c}</span>)
            : <span className="muted" style={{ fontSize: '1.1rem', letterSpacing: 0, fontFamily: 'Atkinson Hyperlegible', textTransform: 'none' }}>Tap letters or type</span>}
        </div>
        <svg viewBox="-170 -165 340 330" width="330" height="320" role="group" aria-label="Letter hive">
          {cells.map((c) => (
            <g key={c.l} onClick={() => setEntry((x) => (x.length < 15 ? x + c.l : x))} style={{ cursor: 'pointer' }} role="button" aria-label={`Letter ${c.l.toUpperCase()}`}>
              <polygon points={hex(c.x, c.y)} fill={c.center ? '#e9b949' : '#ece8de'} stroke="#fff" strokeWidth="5" />
              <text x={c.x} y={c.y + 13} textAnchor="middle" fontSize="38" fontWeight="700" fill="#1f2433"
                fontFamily="Atkinson Hyperlegible">{c.l.toUpperCase()}</text>
            </g>
          ))}
        </svg>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn" onClick={() => setEntry((x) => x.slice(0, -1))}>Delete</button>
          <button className="btn" onClick={() => setOuter(shuffle(outer))} aria-label="Mix letters">Mix</button>
          <button className="btn primary" onClick={submit}>Enter</button>
        </div>
        <button className="btn quiet" onClick={() => onFinish({ rounds: 1 })}>Done for now</button>
      </div>
      <div className="card stack" style={{ gap: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem' }}>{rank}</b>
          <span className="pill">{score} pts</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }} aria-hidden="true">
          {HIVE_RANKS.map(([n], i) => (
            <div key={n} title={n} style={{ flex: 1, height: 8, borderRadius: 4, background: i <= rankIndex ? 'var(--gold)' : 'var(--line)' }} />
          ))}
        </div>
        <span className="muted" style={{ fontSize: '0.95rem' }}>
          {rankIndex < HIVE_RANKS.length - 1
            ? `${Math.ceil(hive.max * HIVE_RANKS[rankIndex + 1][1]) - score} points to ${HIVE_RANKS[rankIndex + 1][0]}`
            : 'Top rank reached.'}
        </span>
        <b>{found.length} {found.length === 1 ? 'word' : 'words'} found</b>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', maxHeight: 260, overflow: 'auto' }}>
          {[...found].sort().map((w) => <span key={w} style={{ textTransform: 'capitalize' }}>{w}</span>)}
        </div>
        <button className="btn" onClick={share} disabled={!found.length}>{copied ? 'Copied to share' : 'Share my result'}</button>
      </div>
    </div>
  );
}
