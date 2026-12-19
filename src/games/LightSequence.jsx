import { useEffect, useMemo, useRef, useState } from 'react';
import { makeRng } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { Shape, SHAPES } from './symbols.jsx';

export const howTo = [
  'Watch the pads light up one at a time.',
  'Then tap the pads in the same order. At higher levels you will sometimes be asked to repeat the order backwards.',
  'Need to see it again? Tap Show again.',
];

const PAD_COLORS = ['#5a46b8', '#d9a21b', '#2e7d5b', '#2c6fb7', '#c0577f', '#4a5568', '#b5533c', '#3a8f9a', '#7d5aa6'];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return {
    pads: l <= 6 ? 4 : l <= 12 ? 6 : 9,
    length: 3 + Math.floor((l - 1) / 2),
    backwards: l >= 15,
    speed: l <= 4 ? 950 : l <= 10 ? 800 : 680,
  };
}

export function judgeSeq(correctUntil, length, replays) {
  if (correctUntil === length) return replays ? 'hold' : 'up';
  if (correctUntil >= length - 1) return 'hold';
  return 'down';
}

export default function LightSequence(props) {
  const r = useRounds({ ...props, maxRounds: 5 });
  if (r.breakScreen) return r.breakScreen;
  return <Pads key={r.key} level={r.lvl} seed={`${props.seed}|ls|${r.round}`} onDone={r.endRound}
    calm={props.settings?.calm} label={`Round ${r.round + 1} of 5`} />;
}

function Pads({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const { seq, backwards } = useMemo(() => {
    const rng = makeRng(seed);
    const s = [];
    for (let i = 0; i < spec.length; i++) {
      let p;
      do p = Math.floor(rng() * spec.pads); while (s.length && p === s[s.length - 1] && rng() < 0.7);
      s.push(p);
    }
    return { seq: s, backwards: spec.backwards && rng() < 0.5 };
  }, [seed, spec.length, spec.pads, spec.backwards]);
  const answer = backwards ? [...seq].reverse() : seq;
  const [lit, setLit] = useState(-1);
  const [mode, setMode] = useState('watch'); // watch | input | over
  const [entered, setEntered] = useState([]);
  const [replays, setReplays] = useState(0);
  const [flash, setFlash] = useState(null);
  const timers = useRef([]);

  const play = () => {
    timers.current.forEach(clearTimeout);
    setMode('watch');
    setEntered([]);
    let t = 700;
    seq.forEach((p) => {
      timers.current.push(setTimeout(() => setLit(p), t));
      timers.current.push(setTimeout(() => setLit(-1), t + spec.speed * 0.7));
      t += spec.speed;
    });
    timers.current.push(setTimeout(() => setMode('input'), t));
  };

  useEffect(() => {
    play();
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  const tap = (p) => {
    if (mode !== 'input') return;
    setFlash(p);
    setTimeout(() => setFlash(null), 200);
    const i = entered.length;
    if (answer[i] !== p) {
      setMode('over');
      onDone(judgeSeq(i, answer.length, replays), `You got ${i} of ${answer.length} in order.`, { delay: 900 });
      return;
    }
    const e = [...entered, p];
    setEntered(e);
    if (e.length === answer.length) {
      setMode('over');
      onDone(judgeSeq(e.length, answer.length, replays), `All ${answer.length} in order${backwards ? ', backwards' : ''}.`);
    }
  };

  const cols = spec.pads === 4 ? 2 : 3;
  const size = spec.pads === 9 ? 150 : 170;

  return (
    <div className="stack" style={{ alignItems: 'center', gap: 18 }}>
      <p className="prompt">
        {mode === 'watch' ? 'Watch carefully…' : mode === 'input'
          ? (backwards ? <b>Now tap them in reverse order, last one first.</b> : 'Now tap them in the same order.')
          : ' '}
      </p>
      <p className="prompt small">{label} · {spec.length} lights · {entered.length} entered</p>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 14 }}>
        {Array.from({ length: spec.pads }).map((_, p) => {
          const on = lit === p || flash === p;
          return (
            <button key={p} className="tile" onClick={() => tap(p)} aria-label={`Pad ${p + 1}`}
              style={{
                width: size, height: size, borderRadius: 18,
                background: on ? PAD_COLORS[p] : '#fff',
                borderColor: PAD_COLORS[p], borderWidth: 4,
                transition: 'background 0.12s',
              }}>
              <Shape shape={SHAPES[p]} color={on ? '#ffffff' : PAD_COLORS[p]} size={size * 0.38} />
            </button>
          );
        })}
      </div>
      <button className="btn quiet" onClick={() => { setReplays(replays + 1); play(); }} disabled={mode !== 'input' || entered.length > 0}>
        Show again
      </button>
    </div>
  );
}
