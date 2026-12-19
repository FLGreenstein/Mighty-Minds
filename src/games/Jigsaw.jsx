import { useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useSpace, Board } from './shared.jsx';

export const howTo = [
  'The picture has been mixed up. Tap one piece, then tap another piece to swap them.',
  'Pieces in the right place get a soft green edge and stay put.',
  'There is no timer and no score. Just enjoy putting it back together.',
];

export const PIECE_CHOICES = [
  { pieces: 6, rows: 2, cols: 3 },
  { pieces: 12, rows: 3, cols: 4 },
  { pieces: 20, rows: 4, cols: 5 },
  { pieces: 30, rows: 5, cols: 6 },
];

const SKIES = [
  { name: 'Morning', top: '#9fd3ff', bottom: '#fdf3d8', sun: '#ffd23f' },
  { name: 'Afternoon', top: '#6fb5f2', bottom: '#d9efff', sun: '#fff1a8' },
  { name: 'Sunset', top: '#f7a072', bottom: '#ffe1a8', sun: '#ff7b54' },
  { name: 'Evening', top: '#7a6fd6', bottom: '#f3c3d8', sun: '#fff4d6' },
];
const HILLS = [
  ['#9bd18b', '#6fb36a', '#4f9a4a'],
  ['#b9d98a', '#8cc26b', '#5f9e52'],
  ['#a4d4c0', '#73b89c', '#4c9479'],
];

// A calm landscape, different each day, drawn as an SVG.
export function scene(seed) {
  const r = makeRng(seed);
  const sky = SKIES[Math.floor(r() * SKIES.length)];
  const hills = HILLS[Math.floor(r() * HILLS.length)];
  const W = 1200, H = 800;
  const sunX = 200 + r() * 800;
  const parts = [];
  parts.push(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.top}"/><stop offset="1" stop-color="${sky.bottom}"/></linearGradient>
    <linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6fe"/><stop offset="1" stop-color="#4b9fe0"/></linearGradient></defs>`);
  parts.push(`<rect width="${W}" height="${H}" fill="url(#s)"/>`);
  parts.push(`<circle cx="${sunX}" cy="${90 + r() * 50}" r="60" fill="${sky.sun}" opacity="0.95"/>`);
  for (let i = 0; i < 6; i++) {
    const x = r() * W, y = 50 + r() * 150, s = 0.5 + r() * 0.8;
    parts.push(`<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="0.9"><ellipse cx="0" cy="0" rx="70" ry="26"/><ellipse cx="-40" cy="8" rx="44" ry="20"/><ellipse cx="45" cy="6" rx="50" ry="22"/><ellipse cx="5" cy="-18" rx="40" ry="24"/></g>`);
  }
  // Far mountains
  let d = `M0 ${H * 0.45}`;
  for (let x = 0; x <= W; x += 80) d += ` L${x} ${H * 0.28 + r() * 110}`;
  parts.push(`<path d="${d} L${W} ${H} L0 ${H} Z" fill="#9d8fd6" opacity="0.85"/>`);
  for (let i = 0; i < 5; i++) { const bx2 = r() * W, by = 120 + r() * 120; parts.push(`<path d="M${bx2 - 12} ${by} q6 -7 12 0 q6 -7 12 0" stroke="#3a3a4a" stroke-width="3" fill="none"/>`); }
  // Lake
  parts.push(`<rect x="0" y="${H * 0.5}" width="${W}" height="${H * 0.5}" fill="url(#w)"/>`);
  for (let i = 0; i < 14; i++) parts.push(`<rect x="${r() * W}" y="${H * 0.52 + r() * H * 0.14}" width="${40 + r() * 90}" height="4" rx="2" fill="#fff" opacity="0.45"/>`);
  // Boat
  const bx = 150 + r() * 700;
  parts.push(`<g transform="translate(${bx} ${H * 0.6})"><path d="M-60 0 H60 L40 26 H-40 Z" fill="#c8553d"/><path d="M0 -90 V0" stroke="#5a4636" stroke-width="5"/><path d="M4 -86 L58 -10 H4 Z" fill="#fff"/></g>`);
  // Near hills
  const hill = (y0, amp, color) => {
    let p = `M0 ${y0}`;
    const k = 2 + Math.floor(r() * 2);
    for (let i = 1; i <= 24; i++) {
      const x = (W / 24) * i;
      p += ` L${x} ${y0 - Math.sin((i / 24) * Math.PI * k + r() * 0.2) * amp}`;
    }
    return `<path d="${p} L${W} ${H} L0 ${H} Z" fill="${color}"/>`;
  };
  parts.push(hill(H * 0.7, 45, hills[0]));
  parts.push(hill(H * 0.82, 35, hills[1]));
  // House
  const hx = 120 + r() * 900;
  const roof = ['#c8553d', '#6a4fd6', '#2c6fb7'][Math.floor(r() * 3)];
  parts.push(`<g transform="translate(${hx} ${H * 0.76})"><rect x="-55" y="-70" width="110" height="80" fill="#fff4e0" stroke="#5a4636" stroke-width="3"/><path d="M-70 -66 L0 -125 L70 -66 Z" fill="${roof}" stroke="#5a4636" stroke-width="3"/><rect x="-14" y="-34" width="28" height="44" fill="#8a5a3c"/><rect x="-44" y="-52" width="22" height="20" fill="#9fd3ff" stroke="#5a4636" stroke-width="2"/><rect x="22" y="-52" width="22" height="20" fill="#9fd3ff" stroke="#5a4636" stroke-width="2"/></g>`);
  // Trees
  for (let i = 0; i < 7; i++) {
    const tx = r() * W;
    if (Math.abs(tx - hx) < 110) continue;
    const ty = H * 0.84 + r() * 60, s = 0.7 + r() * 0.6;
    parts.push(`<g transform="translate(${tx} ${ty}) scale(${s})"><rect x="-7" y="-20" width="14" height="40" fill="#7a5134"/><circle cx="0" cy="-50" r="38" fill="${hills[2]}"/><circle cx="-22" cy="-34" r="24" fill="${hills[2]}"/><circle cx="22" cy="-34" r="24" fill="${hills[2]}"/></g>`);
  }
  parts.push(hill(H * 0.97, 14, hills[2]));
  // Flowers
  const fc = ['#ffd23f', '#ff9fb2', '#ffffff', '#a993ff'];
  for (let i = 0; i < 40; i++) parts.push(`<circle cx="${r() * W}" cy="${H * 0.92 + r() * H * 0.08}" r="${5 + r() * 4}" fill="${fc[Math.floor(r() * fc.length)]}"/>`);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${parts.join('')}</svg>`, ratio: W / H, sky: sky.name };
}

export default function Jigsaw({ onFinish, seed, settings, setSetting }) {
  const [choice, setChoice] = useState(() => PIECE_CHOICES.find((c) => c.pieces === settings.jigsawPieces) || null);
  if (!choice) {
    return (
      <div className="finish fadein">
        <h2>How many pieces?</h2>
        <p className="muted">Pick whatever feels good today.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {PIECE_CHOICES.map((c) => (
            <button key={c.pieces} className="btn big" onClick={() => { setSetting?.('jigsawPieces', c.pieces); setChoice(c); }}>
              {c.pieces}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return <Puzzle choice={choice} seed={seed} onFinish={onFinish} onChange={() => setChoice(null)} />;
}

function Puzzle({ choice, seed, onFinish, onChange }) {
  const { rows, cols } = choice;
  const pic = useMemo(() => scene(`${seed}|jig`), [seed]);
  const url = useMemo(() => `url("data:image/svg+xml;utf8,${encodeURIComponent(pic.svg)}")`, [pic]);
  const count = rows * cols;
  const [order, setOrder] = useState(() => {
    const rng = makeRng(`${seed}|jig|${count}`);
    let o = shuffle([...Array(count).keys()], rng);
    // Make sure most pieces start out of place.
    for (let tries = 0; tries < 20 && o.filter((v, i) => v === i).length > count / 4; tries++) o = shuffle(o, rng);
    return o;
  });
  const [sel, setSel] = useState(null);
  const [ref, space] = useSpace();
  const done = order.every((v, i) => v === i);

  const tap = (i) => {
    if (done || order[i] === i) return;
    if (sel === null) return setSel(i);
    if (sel === i) return setSel(null);
    const o = [...order];
    [o[sel], o[i]] = [o[i], o[sel]];
    setOrder(o);
    setSel(null);
  };

  const maxW = Math.min(space.w, 1000);
  const w = Math.floor(Math.min(maxW, space.h * pic.ratio));
  const h = Math.floor(w / pic.ratio);
  const pw = w / cols, ph = h / rows;
  const placed = order.filter((v, i) => v === i).length;

  return (
    <>
      <div className="row" style={{ justifyContent: 'center' }}>
        <span className="prompt small">{done ? 'All done. What a lovely picture.' : `${placed} of ${count} pieces in place`}</span>
        {!done && <button className="btn quiet" onClick={onChange}>Change pieces</button>}
        {done && <button className="btn primary big" onClick={() => onFinish({ rounds: 1 })} autoFocus>Finish</button>}
      </div>
      <Board innerRef={ref}>
        <div style={{ position: 'relative', width: w, height: h, borderRadius: 18, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          {done ? (
            <div className="fadein" style={{ width: w, height: h, backgroundImage: url, backgroundSize: `${w}px ${h}px` }} />
          ) : order.map((piece, i) => {
            const r = Math.floor(i / cols), c = i % cols;
            const pr = Math.floor(piece / cols), pc = piece % cols;
            const ok = piece === i;
            return (
              <button key={i} onClick={() => tap(i)} aria-label={ok ? 'Piece in place' : `Piece ${i + 1}`}
                style={{
                  position: 'absolute', left: c * pw, top: r * ph, width: pw, height: ph, padding: 0, cursor: ok ? 'default' : 'pointer',
                  backgroundImage: url, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${-pc * pw}px ${-pr * ph}px`,
                  border: 'none',
                  boxShadow: sel === i ? 'inset 0 0 0 6px var(--gold)' : ok ? 'inset 0 0 0 3px rgba(47,143,107,0.9)' : 'inset 0 0 0 1px rgba(255,255,255,0.7)',
                }} />
            );
          })}
        </div>
      </Board>
    </>
  );
}
