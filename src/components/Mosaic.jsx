import { useMemo } from 'react';
import { scene } from '../games/Jigsaw.jsx';
import { makeRng, shuffle } from '../engine/random.js';

// This month's picture: one tile is revealed for every day the workout is finished.
export const MOSAIC_COLS = 6;
export const MOSAIC_ROWS = 5;

export function Mosaic({ month, revealed, width = 420 }) {
  const pic = useMemo(() => scene(`mosaic|${month}`), [month]);
  const url = useMemo(() => `url("data:image/svg+xml;utf8,${encodeURIComponent(pic.svg)}")`, [pic]);
  const order = useMemo(() => shuffle([...Array(MOSAIC_COLS * MOSAIC_ROWS).keys()], makeRng(`mosaic-order|${month}`)), [month]);
  const shown = new Set(order.slice(0, revealed));
  return (
    <div role="img" aria-label={`${revealed} of ${MOSAIC_COLS * MOSAIC_ROWS} tiles of this month's picture revealed`}
      style={{ position: 'relative', width: '100%', maxWidth: width, aspectRatio: `${pic.ratio}`, borderRadius: 10, overflow: 'hidden', background: '#ece8de' }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${MOSAIC_COLS}, 1fr)`, width: '100%', height: '100%', gap: 2 }}>
        {[...Array(MOSAIC_COLS * MOSAIC_ROWS).keys()].map((i) => {
          const r = Math.floor(i / MOSAIC_COLS), c = i % MOSAIC_COLS;
          return shown.has(i) ? (
            <div key={i} style={{ backgroundImage: url, backgroundSize: `${MOSAIC_COLS * 100}% ${MOSAIC_ROWS * 100}%`,
              backgroundPosition: `${(c / (MOSAIC_COLS - 1)) * 100}% ${(r / (MOSAIC_ROWS - 1)) * 100}%` }} />
          ) : (
            <div key={i} style={{ background: (r + c) % 2 ? '#e6e1d4' : '#ece8de' }} />
          );
        })}
      </div>
      {revealed === 0 && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--muted)', padding: 20, textAlign: 'center' }}>
          Finish a day's workout to reveal the first tile.
        </div>
      )}
    </div>
  );
}
