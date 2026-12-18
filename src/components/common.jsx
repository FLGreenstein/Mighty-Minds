import { useEffect } from 'react';
import { makeRng } from '../engine/random.js';

export function speak(text) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    s.speak(u);
  } catch {
    /* speech not available */
  }
}

export function ReadAloud({ text, show }) {
  if (!show || typeof window === 'undefined' || !window.speechSynthesis) return null;
  return (
    <button className="btn quiet" onClick={() => speak(text)} aria-label="Read this to me">
      <SpeakerIcon /> Read to me
    </button>
  );
}

export function Modal({ children, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="card modal fadein" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function SpeakerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const PETALS = ['#ffd23f', '#a993ff', '#ff9fb2', '#7cc6fe', '#ffb35c', '#f2f2f2'];

// One plant for each finished day. It never shrinks.
export function Garden({ count, width = 520, height = 170 }) {
  // Plants fill the front row from the middle outward, then the rows behind.
  const rng = makeRng('garden');
  const cols = 10;
  const rows = 3;
  const spots = [];
  for (let row = 0; row < rows; row++) {
    const rowSpots = [];
    for (let col = 0; col < cols; col++) {
      rowSpots.push({
        x: 30 + col * ((width - 60) / (cols - 1)) + row * 18 + (rng() - 0.5) * 12,
        y: height - 22 - row * 26 + (rng() - 0.5) * 6,
        color: PETALS[Math.floor(rng() * PETALS.length)],
        h: 34 + rng() * 16 - row * 4,
        s: 1.35 - row * 0.15,
      });
    }
    rowSpots.sort((a, b) => Math.abs(a.x - width / 2) - Math.abs(b.x - width / 2));
    spots.push(...rowSpots);
  }
  const shown = spots.slice(0, Math.min(count, spots.length)).sort((a, b) => a.y - b.y);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ maxWidth: width }} role="img"
      aria-label={`Your garden has ${count} ${count === 1 ? 'flower' : 'flowers'}`}>
      <rect x="0" y={height - 70} width={width} height="70" rx="20" fill="#cfe9c4" />
      <rect x="0" y={height - 34} width={width} height="34" rx="16" fill="#b5dca6" />
      {count === 0 && (
        <text x={width / 2} y={height - 30} textAnchor="middle" fontSize="18" fill="#4a5575" fontFamily="Fredoka">
          Finish a day's workout to plant your first flower
        </text>
      )}
      {shown.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
          <path d={`M0 0 V${-s.h}`} stroke="#4f9a4a" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-6" cy={-s.h * 0.45} rx="6" ry="3" fill="#5fae58" transform={`rotate(-30 -6 ${-s.h * 0.45})`} />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy={-s.h - 6} rx="4.5" ry="7" fill={s.color} stroke="rgba(0,0,0,0.12)"
              transform={`rotate(${a} 0 ${-s.h})`} />
          ))}
          <circle cx="0" cy={-s.h} r="4" fill="#f4a300" />
        </g>
      ))}
    </svg>
  );
}
