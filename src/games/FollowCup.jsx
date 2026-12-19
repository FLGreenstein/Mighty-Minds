import { useEffect, useMemo, useRef, useState } from 'react';
import { makeRng } from '../engine/random.js';
import { useRounds } from './shared.jsx';

export const howTo = [
  'Watch the ball go under a cup. The cups then swap places.',
  'Keep your eyes on the cup with the ball. When they stop, tap the cup you think it is under.',
  'Moves are slower in calm mode.',
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { cups: l <= 6 ? 3 : l <= 13 ? 4 : 5, swaps: Math.min(14, 2 + Math.floor(l * 0.6)), ms: Math.max(380, 900 - l * 25) };
}

export default function FollowCup(props) {
  const r = useRounds({ ...props, maxRounds: 4 });
  if (r.breakScreen) return r.breakScreen;
  return <Table key={r.key} level={r.lvl} seed={`${props.seed}|fc|${r.round}`} onDone={r.endRound} calm={props.settings?.calm} label={`Round ${r.round + 1} of 4`} />;
}

function Table({ level, seed, onDone, calm, label }) {
  const spec = specFor(level);
  const ms = calm ? Math.max(spec.ms * 1.5, 1000) : spec.ms;
  const plan = useMemo(() => {
    const rng = makeRng(seed);
    const swaps = [];
    for (let i = 0; i < spec.swaps; i++) {
      const a = Math.floor(rng() * spec.cups);
      let b = Math.floor(rng() * (spec.cups - 1));
      if (b >= a) b++;
      swaps.push([a, b]);
    }
    return { ball: Math.floor(rng() * spec.cups), swaps };
  }, [seed, spec.cups, spec.swaps]);
  // pos[cup] = slot index where that cup currently sits
  const [pos, setPos] = useState(() => [...Array(spec.cups).keys()]);
  const [mode, setMode] = useState('show'); // show | moving | pick | over
  const [picked, setPicked] = useState(null);
  const timers = useRef([]);

  useEffect(() => {
    const t = timers.current;
    t.push(setTimeout(() => setMode('moving'), 1600));
    let p = [...Array(spec.cups).keys()];
    plan.swaps.forEach(([a, b], i) => {
      t.push(setTimeout(() => {
        // swap the cups sitting in slots a and b
        const ca = p.indexOf(a), cb = p.indexOf(b);
        p = [...p];
        p[ca] = b; p[cb] = a;
        setPos(p);
      }, 1900 + i * ms));
    });
    t.push(setTimeout(() => setMode('pick'), 1900 + plan.swaps.length * ms + 200));
    return () => t.forEach(clearTimeout);
  }, [plan, ms, spec.cups]);

  const pick = (cup) => {
    if (mode !== 'pick') return;
    setPicked(cup);
    setMode('over');
    const right = cup === plan.ball;
    onDone(right ? 'up' : 'down', right ? `Found it after ${plan.swaps.length} swaps.` : `It was under another cup. ${plan.swaps.length} swaps.`, { delay: 1400 });
  };

  const slotW = 190;
  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 22 }}>
      <p className="prompt small">{label} · {spec.cups} cups · {plan.swaps.length} swaps</p>
      <p className="prompt">{mode === 'show' ? 'The ball is under this cup…' : mode === 'moving' ? 'Watch closely…' : mode === 'pick' ? 'Which cup has the ball?' : ' '}</p>
      <div style={{ position: 'relative', width: slotW * spec.cups, height: 230 }}>
        {[...Array(spec.cups).keys()].map((cup) => {
          const lifted = mode === 'show' ? cup === plan.ball : mode === 'over' && (cup === picked || cup === plan.ball);
          return (
            <div key={cup} className="keep-motion" style={{ position: 'absolute', left: pos[cup] * slotW, top: 0, width: slotW, height: 230,
              transition: `left ${ms * 0.85}ms ease-in-out` }}>
              {(mode === 'show' || mode === 'over') && cup === plan.ball && (
                <div style={{ position: 'absolute', left: slotW / 2 - 22, top: 176, width: 44, height: 44, borderRadius: '50%', background: '#c0392b', boxShadow: 'inset -6px -6px 0 rgba(0,0,0,0.15)' }} />
              )}
              <button onClick={() => pick(cup)} aria-label={`Cup ${pos[cup] + 1}`} className="keep-motion"
                style={{ position: 'absolute', left: slotW / 2 - 70, top: lifted ? 10 : 80, width: 140, height: 150, border: 'none', background: 'none',
                  padding: 0, cursor: mode === 'pick' ? 'pointer' : 'default', transition: 'top 0.35s ease',
                  outline: mode === 'over' && cup === picked ? `4px solid ${cup === plan.ball ? 'var(--good)' : 'var(--soft-red)'}` : 'none', borderRadius: 12 }}>
                <svg viewBox="0 0 140 150" width="140" height="150" aria-hidden="true">
                  <path d="M30 10 H110 L128 140 H12 Z" fill="#5a46b8" stroke="#3f2f8f" strokeWidth="4" strokeLinejoin="round" />
                  <rect x="8" y="132" width="124" height="14" rx="6" fill="#3f2f8f" />
                  <path d="M40 30 H100" stroke="rgba(255,255,255,0.35)" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
