import { useMemo, useState } from 'react';
import { makeRng, pick } from '../engine/random.js';
import { useRounds, Numpad } from './shared.jsx';

export const howTo = [
  'A name and phone number appear. Read it and remember it, then tap I\'ve got it.',
  'The number disappears. Type it back from memory using the keypad.',
  'Numbers get longer as you go. Saying them in groups out loud can help.',
];

const NAMES = ['Dr. Patel', 'the pharmacy', 'Aunt Carol', 'the garage', 'the library', 'Mr. Okafor', 'the bakery', 'Linda',
  'the dentist', 'the hardware store', 'cousin Joe', 'the plumber', 'Mrs. Rivera', 'the vet', 'the bank', 'Grandma Rose'];

// Digits to remember for levels 1–20.
export const lengthFor = (level) => Math.min(12, 3 + Math.floor((Math.max(1, level) - 1) / 2));

export function group(digits) {
  const n = digits.length;
  if (n <= 4) return [digits];
  if (n <= 7) return [digits.slice(0, 3), digits.slice(3)];
  if (n <= 10) return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)];
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10), digits.slice(10)];
}

export function judgePhone(answer, entered) {
  let wrong = 0;
  for (let i = 0; i < answer.length; i++) if (answer[i] !== entered[i]) wrong++;
  return wrong === 0 ? 'up' : wrong === 1 ? 'hold' : 'down';
}

export default function PhoneNumber(props) {
  const r = useRounds({ ...props, maxRounds: 4 });
  if (r.breakScreen) return r.breakScreen;
  return <Recall key={r.key} level={r.lvl} seed={`${props.seed}|pn|${r.round}`} onDone={r.endRound} label={`Number ${r.round + 1} of 4`} />;
}

function Recall({ level, seed, onDone, label }) {
  const { name, digits } = useMemo(() => {
    const rng = makeRng(seed);
    const len = lengthFor(level);
    let d = '';
    for (let i = 0; i < len; i++) d += Math.floor(rng() * 10);
    return { name: pick(NAMES, rng), digits: d };
  }, [level, seed]);
  const [mode, setMode] = useState('study');
  const [entered, setEntered] = useState('');
  const groups = group(digits);

  const submit = () => {
    if (entered.length !== digits.length || mode !== 'recall') return;
    setMode('over');
    const outcome = judgePhone(digits, entered);
    onDone(outcome, outcome === 'up' ? `All ${digits.length} digits correct.` : `The number was ${groups.join(' ')}.`, { delay: 1400 });
  };

  if (mode === 'study') {
    return (
      <div className="stack fadein" style={{ alignItems: 'center', gap: 24 }}>
        <p className="prompt small">{label}</p>
        <p className="prompt">The number for <b>{name}</b> is:</p>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '3.4rem', fontWeight: 600, letterSpacing: '0.06em' }}>
          {groups.join(' ')}
        </div>
        <button className="btn primary big" onClick={() => setMode('recall')} autoFocus>I've got it</button>
      </div>
    );
  }

  const shown = digits.split('').map((d, i) => (i < entered.length ? entered[i] : '·'));
  let k = 0;
  const shownGroups = groups.map((g) => shown.slice(k, (k += g.length)).join(''));

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 18 }}>
      <p className="prompt">What was the number for <b>{name}</b>?</p>
      <div style={{ fontFamily: 'var(--serif)', fontSize: '3rem', fontWeight: 600, letterSpacing: '0.12em', minHeight: '1.3em',
        color: mode === 'over' ? (judgePhone(digits, entered) === 'up' ? 'var(--good)' : 'var(--soft-red)') : 'var(--ink)' }}>
        {shownGroups.join(' ')}
      </div>
      <Numpad disabled={mode !== 'recall'}
        onDigit={(n) => setEntered((e) => (e.length < digits.length ? e + n : e))}
        onBack={() => setEntered((e) => e.slice(0, -1))}
        onEnter={submit} enterLabel="Check" />
    </div>
  );
}
