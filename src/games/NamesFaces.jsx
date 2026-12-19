import { useMemo, useState } from 'react';
import { makeRng, pick, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { FIRST_NAMES, JOBS } from './content.js';

export const howTo = [
  'You will meet a few people. Look at each face and read their name, then tap I\'ve got it.',
  'Then each face appears again. Tap the right name for each person.',
  'At higher levels you will also be asked what they do for work.',
];

const SKIN = ['#f5d6c0', '#e8b896', '#d39b72', '#a86f4c', '#7a4b31', '#5a3825'];
const HAIR = ['#2b2b2b', '#5a3a22', '#8a5a33', '#c9a36b', '#d9d4cc', '#9a9a9a', '#a3462b'];
const SHIRT = ['#5a46b8', '#2e7d5b', '#2c6fb7', '#c0577f', '#d9a21b', '#4a5568', '#b5533c'];

export function makeFace(rng) {
  return {
    skin: pick(SKIN, rng), hair: pick(HAIR, rng), shirt: pick(SHIRT, rng),
    style: Math.floor(rng() * 5), glasses: rng() < 0.4, beard: rng() < 0.25, hat: rng() < 0.18, earrings: rng() < 0.25,
  };
}

export function Face({ f, size = 150 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ borderRadius: 14, background: '#efe9dc' }}>
      <path d="M14 100 C16 78 30 72 50 72 C70 72 84 78 86 100 Z" fill={f.shirt} />
      <rect x="43" y="60" width="14" height="14" fill={f.skin} />
      {f.style === 2 && <path d="M24 46 C22 74 30 82 40 70 L60 70 C70 82 78 74 76 46 Z" fill={f.hair} />}
      <ellipse cx="50" cy="45" rx="20" ry="24" fill={f.skin} />
      {f.style === 0 && <path d="M30 40 C30 18 70 18 70 40 C66 30 56 27 50 28 C42 27 34 30 30 40 Z" fill={f.hair} />}
      {f.style === 1 && <path d="M29 46 C26 16 74 16 71 46 C70 34 64 26 50 26 C38 26 31 34 29 46 Z" fill={f.hair} />}
      {f.style === 2 && <path d="M28 44 C27 16 73 16 72 44 C66 30 58 26 50 26 C40 26 32 32 28 44 Z" fill={f.hair} />}
      {f.style === 3 && <path d="M32 36 C34 22 66 22 68 36 C62 31 38 31 32 36 Z" fill={f.hair} />}
      {f.style === 4 && <><path d="M30 42 C28 18 72 18 70 42 C64 30 36 30 30 42 Z" fill={f.hair} /><circle cx="50" cy="19" r="8" fill={f.hair} /></>}
      {f.hat && <path d="M26 30 C28 12 72 12 74 30 Z M20 30 H80 V34 H20 Z" fill="#3d3a4a" />}
      <circle cx="42" cy="46" r="2.3" fill="#2a2a2a" />
      <circle cx="58" cy="46" r="2.3" fill="#2a2a2a" />
      {f.glasses && <g fill="none" stroke="#2a2a2a" strokeWidth="1.6"><circle cx="42" cy="46" r="6" /><circle cx="58" cy="46" r="6" /><path d="M48 46 H52" /></g>}
      <path d="M44 58 Q50 62 56 58" stroke="#7a3b2e" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {f.beard && <path d="M32 52 C34 72 66 72 68 52 C64 64 58 66 50 66 C42 66 36 64 32 52 Z" fill={f.hair} />}
      {f.earrings && <><circle cx="30" cy="54" r="2" fill="#e9b949" /><circle cx="70" cy="54" r="2" fill="#e9b949" /></>}
    </svg>
  );
}

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { people: Math.min(8, 2 + Math.floor((l - 1) / 3)), jobs: l >= 12 };
}

export function judgeNames(wrong) { return wrong === 0 ? 'up' : wrong === 1 ? 'hold' : 'down'; }

export default function NamesFaces(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Round key={r.key} level={r.lvl} seed={`${props.seed}|nf|${r.round}`} onDone={r.endRound} label={`Group ${r.round + 1} of 2`} />;
}

function Round({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const people = useMemo(() => {
    const rng = makeRng(seed);
    const names = shuffle(FIRST_NAMES, rng).slice(0, spec.people);
    const jobs = shuffle(JOBS, rng);
    return names.map((n, i) => ({ name: n, job: jobs[i], face: makeFace(rng), id: i }));
  }, [seed, spec.people]);
  const questions = useMemo(() => {
    const rng = makeRng(`${seed}|q`);
    const qs = shuffle(people, rng).map((p) => ({ p, kind: 'name' }));
    if (spec.jobs) qs.push(...shuffle(people, rng).slice(0, Math.ceil(people.length / 2)).map((p) => ({ p, kind: 'job' })));
    return qs;
  }, [people, seed, spec.jobs]);
  const [mode, setMode] = useState('study');
  const [qi, setQi] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [answer, setAnswer] = useState(null);

  if (mode === 'study') {
    return (
      <div className="stack fadein" style={{ alignItems: 'center', gap: 18 }}>
        <p className="prompt small">{label} · meet {people.length} people</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center', maxWidth: 980 }}>
          {people.map((p) => (
            <div key={p.id} className="stack" style={{ alignItems: 'center', gap: 6 }}>
              <Face f={p.face} size={people.length > 6 ? 130 : 150} />
              <b style={{ fontSize: '1.25rem' }}>{p.name}</b>
              {spec.jobs && <span className="muted">{p.job}</span>}
            </div>
          ))}
        </div>
        <button className="btn primary big" onClick={() => setMode('ask')} autoFocus>I've got it</button>
      </div>
    );
  }

  const q = questions[qi];
  const right = q.kind === 'name' ? q.p.name : q.p.job;
  const options = q.kind === 'name' ? people.map((p) => p.name) : people.map((p) => p.job);
  const choose = (o) => {
    if (answer) return;
    setAnswer(o);
    const w = wrong + (o === right ? 0 : 1);
    setWrong(w);
    setTimeout(() => {
      setAnswer(null);
      if (qi + 1 < questions.length) setQi(qi + 1);
      else onDone(judgeNames(w), `${questions.length - w} of ${questions.length} correct.`, { delay: 0 });
    }, o === right ? 600 : 1500);
  };

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 16 }}>
      <p className="prompt small">Question {qi + 1} of {questions.length}</p>
      <Face f={q.p.face} size={190} />
      <h2 style={{ fontSize: '1.7rem' }}>{q.kind === 'name' ? 'Who is this?' : `What does ${q.p.name} do?`}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 900 }}>
        {options.map((o) => (
          <button key={o} className="tile" onClick={() => choose(o)}
            style={{ height: 62, padding: '0 22px', fontSize: '1.25rem', fontWeight: 700,
              background: answer && o === right ? 'var(--good-wash)' : answer === o ? '#f7e1dc' : '#fff',
              borderColor: answer && o === right ? 'var(--good)' : answer === o ? 'var(--soft-red)' : 'var(--line)' }}>{o}</button>
        ))}
      </div>
    </div>
  );
}
