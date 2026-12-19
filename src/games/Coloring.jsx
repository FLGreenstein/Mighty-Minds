import { useMemo, useState } from 'react';
import { makeRng } from '../engine/random.js';
import { useApp } from '../state.jsx';

export const howTo = [
  'Pick a color from the palette, then tap any part of the pattern to fill it.',
  'There is no right or wrong, no timer and no score. Make it whatever you like.',
  'Tap Finished when you are happy with it.',
];

const PALETTES = [
  ['#5a46b8', '#a89be0', '#e9b949', '#f3dfa2', '#2e7d5b', '#9fcfb5', '#c0577f', '#f1c4d3', '#2c6fb7', '#a9c8ea', '#1f2433', '#ffffff'],
  ['#8c3b2e', '#d98c5f', '#f2c879', '#f7e7c4', '#4f6d3a', '#a3b88c', '#355c7d', '#8fb3cf', '#6c5b7b', '#c5b4d1', '#3a3a3a', '#ffffff'],
];

// A mandala of rings, each split into petals or segments. Every piece can be filled.
function makeMandala(seed) {
  const rng = makeRng(seed);
  const parts = [];
  const sym = [8, 10, 12, 16][Math.floor(rng() * 4)];
  const rings = [0, 34, 70, 108, 150, 196, 240];
  for (let r = 0; r < rings.length - 1; r++) {
    const r0 = rings[r], r1 = rings[r + 1];
    const style = r === 0 ? 'disc' : ['petal', 'segment', 'scallop'][Math.floor(rng() * 3)];
    const count = r === 0 ? 1 : sym * (rng() < 0.3 ? 2 : 1);
    const offset = rng() < 0.5 ? 0.5 : 0;
    if (style === 'disc') { parts.push(`M0 ${-r1} A${r1} ${r1} 0 1 1 -0.01 ${-r1} Z`); continue; }
    for (let i = 0; i < count; i++) {
      const a0 = ((i + offset) / count) * Math.PI * 2, a1 = ((i + 1 + offset) / count) * Math.PI * 2, am = (a0 + a1) / 2;
      const P = (rad, a) => `${(rad * Math.sin(a)).toFixed(1)} ${(-rad * Math.cos(a)).toFixed(1)}`;
      if (style === 'segment') {
        parts.push(`M${P(r0, a0)} L${P(r1, a0)} A${r1} ${r1} 0 0 1 ${P(r1, a1)} L${P(r0, a1)} A${r0} ${r0} 0 0 0 ${P(r0, a0)} Z`);
      } else if (style === 'petal') {
        // A segment behind, with a petal drawn on top; both can be colored.
        parts.push(`M${P(r0, a0)} L${P(r1, a0)} A${r1} ${r1} 0 0 1 ${P(r1, a1)} L${P(r0, a1)} A${r0} ${r0} 0 0 0 ${P(r0, a0)} Z`);
        parts.push(`M${P(r0 + 3, am)} Q${P((r0 + r1) / 2, a0 + 0.02)} ${P(r1 - 4, am)} Q${P((r0 + r1) / 2, a1 - 0.02)} ${P(r0 + 3, am)} Z`);
      } else {
        parts.push(`M${P(r0, a0)} L${P(r1 - 14, a0)} Q${P(r1 + 10, am)} ${P(r1 - 14, a1)} L${P(r0, a1)} A${r0} ${r0} 0 0 0 ${P(r0, a0)} Z`);
      }
    }
  }
  return parts;
}

export default function Coloring({ onFinish, seed }) {
  const { date } = useApp();
  const shapes = useMemo(() => makeMandala(`${seed}|color`), [seed]);
  const palette = PALETTES[date.charCodeAt(date.length - 1) % PALETTES.length];
  const [fills, setFills] = useState({});
  const [color, setColor] = useState(palette[0]);
  const filled = Object.keys(fills).length;

  return (
    <div className="row" style={{ gap: 36, flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
      <svg viewBox="-250 -250 500 500" style={{ width: 'min(68vh, 560px)', height: 'min(68vh, 560px)' }} role="img" aria-label="Coloring pattern">
        <circle r="246" fill="#fff" stroke="#1f2433" strokeWidth="2" />
        {shapes.map((d, i) => (
          <path key={i} d={d} fill={fills[i] || '#fff'} stroke="#1f2433" strokeWidth="1.6" strokeLinejoin="round"
            onClick={() => setFills({ ...fills, [i]: color })} style={{ cursor: 'pointer' }} />
        ))}
      </svg>
      <div className="stack" style={{ alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 60px)', gap: 10 }}>
          {palette.map((c) => (
            <button key={c} onClick={() => setColor(c)} aria-label={`Color ${c}`} aria-pressed={color === c}
              style={{ width: 60, height: 60, borderRadius: 12, background: c, cursor: 'pointer',
                border: color === c ? '4px solid var(--ink)' : '2px solid var(--line)', boxShadow: color === c ? '0 0 0 3px #fff inset' : 'none' }} />
          ))}
        </div>
        <span className="muted">{filled} of {shapes.length} pieces colored</span>
        <button className="btn" onClick={() => setFills({})} disabled={!filled}>Start again</button>
        <button className="btn primary big" onClick={() => onFinish({ rounds: 1 })}>Finished</button>
      </div>
    </div>
  );
}
