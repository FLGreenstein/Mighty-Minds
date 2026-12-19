import { useMemo, useState } from 'react';
import { makeRng, shuffle, pick } from '../engine/random.js';
import { useSpace, Board } from './shared.jsx';

export const howTo = [
  'Find the hidden words in the grid. They run across, down or diagonally, and on the largest size some run backwards.',
  'Tap the first letter of a word, then tap its last letter.',
  'No timer and no score. Pick a size that feels good today.',
];

export const THEMES = {
  'In the garden': ['TULIP', 'DAISY', 'ROSE', 'FERN', 'HOSE', 'SEEDS', 'SHOVEL', 'LILAC', 'IVY', 'BLOOM', 'MULCH', 'PANSY', 'ORCHID', 'HEDGE', 'POPPY', 'THYME'],
  'In the kitchen': ['KETTLE', 'SPOON', 'WHISK', 'OVEN', 'LADLE', 'BOWL', 'APRON', 'TOAST', 'PLATE', 'TEAPOT', 'SKILLET', 'GRATER', 'BUTTER', 'FLOUR', 'PANTRY', 'MUG'],
  'At the seaside': ['WAVES', 'SAND', 'SHELL', 'GULL', 'PIER', 'TIDE', 'CRAB', 'DUNES', 'BOAT', 'SAIL', 'CORAL', 'OYSTER', 'HARBOR', 'BREEZE', 'ANCHOR', 'KELP'],
  'Travel': ['TRAIN', 'TICKET', 'MAP', 'HOTEL', 'BAGGAGE', 'PLANE', 'CRUISE', 'PASSPORT', 'ROUTE', 'TOUR', 'CAMERA', 'POSTCARD', 'JOURNEY', 'ATLAS', 'FERRY', 'VISA'],
  'Music': ['PIANO', 'VIOLIN', 'CHOIR', 'TEMPO', 'BANJO', 'FLUTE', 'DRUM', 'OPERA', 'WALTZ', 'CELLO', 'HARP', 'MELODY', 'RHYTHM', 'GUITAR', 'TRUMPET', 'CHORD'],
  'Birds': ['ROBIN', 'WREN', 'FINCH', 'HERON', 'EAGLE', 'OWL', 'SPARROW', 'CARDINAL', 'DOVE', 'CROW', 'HAWK', 'PELICAN', 'GOOSE', 'SWAN', 'PARROT', 'STORK'],
  'Weather': ['RAIN', 'SNOW', 'CLOUD', 'SUNNY', 'STORM', 'BREEZE', 'FROST', 'THUNDER', 'MIST', 'HAIL', 'RAINBOW', 'DRIZZLE', 'FOGGY', 'SLEET', 'GUST', 'CHILLY'],
  'Around town': ['BAKERY', 'LIBRARY', 'BANK', 'PARK', 'MARKET', 'CHURCH', 'SCHOOL', 'CAFE', 'MUSEUM', 'THEATER', 'STATION', 'BRIDGE', 'SQUARE', 'DINER', 'FLORIST', 'TOWER'],
};

export const SIZES = [
  { name: 'Small', n: 8, words: 6, back: false },
  { name: 'Medium', n: 10, words: 8, back: false },
  { name: 'Large', n: 13, words: 12, back: true },
];

export function makeSearch(seed, size) {
  const rng = makeRng(seed);
  const theme = pick(Object.keys(THEMES), rng);
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  if (size.back) dirs.push([0, -1], [-1, 0], [-1, -1], [1, -1]);
  const grid = Array(size.n * size.n).fill('');
  const placed = [];
  for (const word of shuffle(THEMES[theme].filter((w) => w.length <= size.n), rng)) {
    if (placed.length >= size.words) break;
    for (let tries = 0; tries < 80; tries++) {
      const [dr, dc] = pick(dirs, rng);
      const r0 = Math.floor(rng() * size.n), c0 = Math.floor(rng() * size.n);
      const r1 = r0 + dr * (word.length - 1), c1 = c0 + dc * (word.length - 1);
      if (r1 < 0 || r1 >= size.n || c1 < 0 || c1 >= size.n) continue;
      let fits = true;
      for (let k = 0; k < word.length; k++) {
        const ch = grid[(r0 + dr * k) * size.n + c0 + dc * k];
        if (ch && ch !== word[k]) { fits = false; break; }
      }
      if (!fits) continue;
      const cells = [];
      for (let k = 0; k < word.length; k++) { const i = (r0 + dr * k) * size.n + c0 + dc * k; grid[i] = word[k]; cells.push(i); }
      placed.push({ word, cells });
      break;
    }
  }
  const letters = 'AEIOURSTLNMDCHBPGKWY';
  for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = letters[Math.floor(rng() * letters.length)];
  return { theme, grid, placed, n: size.n };
}

export default function WordSearch({ onFinish, seed, settings, setSetting }) {
  const [size, setSize] = useState(() => SIZES.find((s) => s.name === settings?.searchSize) || null);
  if (!size) {
    return (
      <div className="finish fadein">
        <h2>Which size today?</h2>
        <div className="row" style={{ justifyContent: 'center' }}>
          {SIZES.map((s) => (
            <button key={s.name} className="btn big" onClick={() => { setSetting?.('searchSize', s.name); setSize(s); }}>
              {s.name} · {s.words} words
            </button>
          ))}
        </div>
      </div>
    );
  }
  return <Search size={size} seed={seed} onFinish={onFinish} onChange={() => setSize(null)} />;
}

function Search({ size, seed, onFinish, onChange }) {
  const game = useMemo(() => makeSearch(`${seed}|ws|${size.name}`, size), [seed, size]);
  const [found, setFound] = useState([]);
  const [start, setStart] = useState(null);
  const [msg, setMsg] = useState('Tap the first letter of a word.');
  const [ref, space] = useSpace();
  const n = game.n;
  const foundCells = new Set(found.flatMap((w) => game.placed.find((p) => p.word === w).cells));
  const done = found.length === game.placed.length;

  const tap = (i) => {
    if (done) return;
    if (start === null) { setStart(i); setMsg('Now tap the last letter.'); return; }
    if (start === i) { setStart(null); setMsg('Tap the first letter of a word.'); return; }
    const hit = game.placed.find((p) => !found.includes(p.word) &&
      ((p.cells[0] === start && p.cells[p.cells.length - 1] === i) || (p.cells[0] === i && p.cells[p.cells.length - 1] === start)));
    setStart(null);
    if (hit) { setFound([...found, hit.word]); setMsg(`Found ${hit.word}.`); }
    else setMsg('Not a word from the list. Try again.');
  };

  const cell = Math.floor(Math.min((space.h - 10) / n, (space.w - 320) / n, 62));

  return (
    <Board innerRef={ref}>
      <div className="row" style={{ gap: 36, flexWrap: 'nowrap', alignItems: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, ${cell}px)`, background: '#fff', border: '1px solid var(--line)', borderRadius: 12, padding: 8 }}>
          {game.grid.map((ch, i) => (
            <button key={i} onClick={() => tap(i)} aria-label={ch}
              style={{ width: cell, height: cell, border: 'none', cursor: 'pointer', fontFamily: 'var(--serif)', fontWeight: 600,
                fontSize: Math.floor(cell * 0.52), color: 'var(--ink)', borderRadius: 8,
                background: i === start ? '#f3dfa2' : foundCells.has(i) ? '#d9d2f3' : 'transparent' }}>{ch}</button>
          ))}
        </div>
        <div className="stack" style={{ gap: 10, width: 260 }}>
          <b style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem' }}>{game.theme}</b>
          {game.placed.map((p) => (
            <span key={p.word} style={{ fontSize: '1.1rem', textDecoration: found.includes(p.word) ? 'line-through' : 'none',
              color: found.includes(p.word) ? 'var(--muted)' : 'var(--ink)' }}>{p.word}</span>
          ))}
          <p className="muted" style={{ minHeight: '1.5em' }}>{done ? 'All found. Nicely done.' : msg}</p>
          {done ? <button className="btn primary big" onClick={() => onFinish({ rounds: 1 })} autoFocus>Finish</button>
            : <button className="btn quiet" onClick={onChange}>Change size</button>}
          {!done && <button className="btn quiet" onClick={() => onFinish({ rounds: 1 })}>I'm finished</button>}
        </div>
      </div>
    </Board>
  );
}
