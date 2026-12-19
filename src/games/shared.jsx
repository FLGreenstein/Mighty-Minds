import { useCallback, useEffect, useRef, useState } from 'react';

// Measures the space a board can use, so boards always fit without scrolling.
// Uses a callback ref so a board that unmounts between rounds is measured again.
export function useSpace() {
  const [size, setSize] = useState({ w: 900, h: 560 });
  const observer = useRef(null);
  const ref = useCallback((el) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) setSize({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();
    observer.current = new ResizeObserver(measure);
    observer.current.observe(el);
  }, []);
  useEffect(() => () => observer.current?.disconnect(), []);
  return [ref, size];
}

export function Board({ children, innerRef }) {
  return (
    <div ref={innerRef} style={{ flex: 1, width: '100%', minHeight: 0, display: 'grid', placeItems: 'center' }}>
      {children}
    </div>
  );
}

// Pause between rounds. Shows a plain result, and the person decides when to go on.
export function RoundBreak({ title, detail, onNext, onStop, nextLabel = 'Next one' }) {
  return (
    <div className="finish fadein">
      <h2>{title}</h2>
      {detail && <p className="result">{detail}</p>}
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn primary big" onClick={onNext} autoFocus>{nextLabel}</button>
        <button className="btn quiet big" onClick={onStop}>I'm finished</button>
      </div>
    </div>
  );
}

const TITLES = { up: 'Solved', hold: 'Done', down: 'Good effort' };

// Rounds keep coming until this many are done or this much time has passed.
export const MAX_ROUNDS = 3;
export const ROUND_TIME_MS = 4 * 60 * 1000;

// Shared round flow for games: report each round's outcome, pause, end the activity.
export function useRounds({ level, onRound, onFinish, maxRounds = MAX_ROUNDS, timeMs = ROUND_TIME_MS }) {
  const [round, setRound] = useState(0);
  const [lvl, setLvl] = useState(level);
  const [phase, setPhase] = useState('play');
  const [last, setLast] = useState(null);
  const began = useRef(Date.now());

  const endRound = useCallback((outcome, detail, { delay = 600, final = false } = {}) => {
    const nl = onRound(outcome);
    const more = !final && round + 1 < maxRounds && Date.now() - began.current < timeMs;
    setTimeout(() => {
      setLvl(nl);
      setLast({ outcome, detail });
      if (more) setPhase('break');
      else onFinish({ rounds: round + 1 });
    }, delay);
  }, [onRound, onFinish, round, maxRounds, timeMs]);

  const next = () => { setRound((r) => r + 1); setPhase('play'); };
  const stop = () => onFinish({ rounds: round + 1 });

  const breakScreen = phase === 'break'
    ? <RoundBreak title={TITLES[last?.outcome] || 'Done'} detail={last?.detail} onNext={next} onStop={stop} />
    : null;

  return { round, lvl, phase, endRound, breakScreen, stop, key: `${round}|${lvl}` };
}

export function Numpad({ onDigit, onBack, onEnter, enterLabel = 'Enter', disabled }) {
  useEffect(() => {
    const k = (e) => {
      if (disabled) return;
      if (/^[0-9]$/.test(e.key)) onDigit(Number(e.key));
      else if (e.key === 'Backspace') onBack();
      else if (e.key === 'Enter') onEnter?.();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  return (
    <div className="numpad">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
        <button key={n} className="tile" onClick={() => onDigit(n)} disabled={disabled}>{n}</button>
      ))}
      <button className="tile" onClick={onBack} disabled={disabled} aria-label="Delete" style={{ fontSize: '1.2rem' }}>⌫</button>
      <button className="tile" onClick={() => onDigit(0)} disabled={disabled}>0</button>
      {onEnter ? (
        <button className="tile" onClick={onEnter} disabled={disabled}
          style={{ background: 'var(--purple)', color: '#fff', borderColor: 'var(--purple)', fontSize: '1.05rem' }}>{enterLabel}</button>
      ) : <span />}
    </div>
  );
}

export function LetterKeys({ onLetter, onBack, letters = 'abcdefghijklmnopqrstuvwxyz', disabled }) {
  useEffect(() => {
    const k = (e) => {
      if (disabled) return;
      const ch = e.key.toLowerCase();
      if (/^[a-z]$/.test(ch) && letters.includes(ch)) onLetter(ch);
      else if (e.key === 'Backspace') onBack?.();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  return (
    <div className="keyrow">
      {[...letters].map((l) => (
        <button key={l} className="tile" onClick={() => onLetter(l)} disabled={disabled}>{l.toUpperCase()}</button>
      ))}
      {onBack && <button className="tile" onClick={onBack} disabled={disabled} aria-label="Delete" style={{ width: 80 }}>⌫</button>}
    </div>
  );
}
