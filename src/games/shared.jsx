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

// Calm pause between rounds. The person decides when to go on.
export function RoundBreak({ title, detail, onNext, onStop, nextLabel = 'Next one' }) {
  return (
    <div className="finish fadein">
      <h2>{title}</h2>
      {detail && <p className="muted" style={{ fontSize: '1.15rem' }}>{detail}</p>}
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn primary big" onClick={onNext} autoFocus>{nextLabel}</button>
        <button className="btn quiet big" onClick={onStop}>I'm finished</button>
      </div>
    </div>
  );
}

const PRAISE = ['Nice work!', 'Well done!', 'Lovely!', 'Great job!', 'You got it!'];
export const praise = (n) => PRAISE[n % PRAISE.length];

// Rounds keep coming until this many are done or this much time has passed.
export const MAX_ROUNDS = 3;
export const ROUND_TIME_MS = 4 * 60 * 1000;
