import { useEffect, useMemo, useState } from 'react';
import { makeSudoku } from './puzzleLogic.js';
import { useRounds, useSpace, Board } from './shared.jsx';

export const howTo = [
  'Fill the grid so every row, every column and every outlined box contains each number exactly once.',
  'Tap an empty square, then tap a number. Tap Erase to clear a square.',
  'Tap Check to see any mistakes. It starts with small 4 × 4 grids and grows to the full 9 × 9.',
];

export function judgeSudoku(checks, mistakesShown, gaveUp) {
  if (gaveUp) return 'down';
  return checks <= 1 && mistakesShown === 0 ? 'up' : 'hold';
}

export default function MiniSudoku(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Grid key={r.key} level={r.lvl} seed={`${props.seed}|sd|${r.round}`} onDone={r.endRound} />;
}

function Grid({ level, seed, onDone }) {
  const game = useMemo(() => makeSudoku(level, seed), [level, seed]);
  const { n, br, bc } = game;
  const [cells, setCells] = useState(game.puzzle);
  const [sel, setSel] = useState(() => game.puzzle.indexOf(0));
  const [bad, setBad] = useState(new Set());
  const [checks, setChecks] = useState(0);
  const [shown, setShown] = useState(0);
  const [over, setOver] = useState(false);
  const [ref, space] = useSpace();

  const put = (v) => {
    if (over || sel < 0 || game.puzzle[sel]) return;
    const c = [...cells];
    c[sel] = v;
    setCells(c);
    const b = new Set(bad); b.delete(sel); setBad(b);
    if (c.every((x, i) => x === game.solution[i])) {
      setOver(true);
      onDone(judgeSudoku(checks, shown, false), `${n} × ${n} grid solved${checks ? ` with ${checks} ${checks === 1 ? 'check' : 'checks'}` : ' without checking'}.`);
    }
  };

  const check = () => {
    const b = new Set(cells.map((v, i) => (v && v !== game.solution[i] ? i : -1)).filter((i) => i >= 0));
    setBad(b);
    setChecks(checks + 1);
    setShown(shown + b.size);
  };

  useEffect(() => {
    const k = (e) => {
      const d = Number(e.key);
      if (d >= 1 && d <= n) put(d);
      if (e.key === 'Backspace' || e.key === 'Delete') put(0);
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n };
      if (moves[e.key]) setSel((s) => Math.min(n * n - 1, Math.max(0, s + moves[e.key])));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const size = Math.floor(Math.min((space.h - 20) / n, (space.w - 300) / n, n === 4 ? 110 : n === 6 ? 84 : 62));
  const sr = Math.floor(sel / n), sc = sel % n;

  return (
    <Board innerRef={ref}>
      <div className="row" style={{ gap: 36, flexWrap: 'nowrap', alignItems: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, ${size}px)`, border: '3px solid var(--ink)', borderRadius: 6, background: 'var(--ink)', gap: 0 }}>
          {cells.map((v, i) => {
            const r = Math.floor(i / n), c = i % n;
            const given = !!game.puzzle[i];
            const related = r === sr || c === sc;
            return (
              <button key={i} onClick={() => setSel(i)} aria-label={`Row ${r + 1} column ${c + 1}${v ? `: ${v}` : ''}`}
                style={{
                  width: size, height: size, padding: 0, cursor: 'pointer', fontFamily: 'var(--serif)',
                  fontSize: Math.floor(size * 0.5), fontWeight: given ? 700 : 400,
                  color: bad.has(i) ? 'var(--soft-red)' : given ? 'var(--ink)' : 'var(--purple)',
                  background: i === sel ? '#f3dfa2' : bad.has(i) ? '#f7e1dc' : related ? '#f1eee6' : '#fff',
                  border: 'none',
                  borderRight: c === n - 1 ? 'none' : (c + 1) % bc === 0 ? '3px solid var(--ink)' : '1px solid #cfc9bc',
                  borderBottom: r === n - 1 ? 'none' : (r + 1) % br === 0 ? '3px solid var(--ink)' : '1px solid #cfc9bc',
                }}>{v || ''}</button>
            );
          })}
        </div>
        <div className="stack" style={{ alignItems: 'center', gap: 12, width: 250 }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n === 4 ? 2 : 3}, 72px)`, gap: 10 }}>
            {Array.from({ length: n }, (_, k) => k + 1).map((d) => (
              <button key={d} className="tile" style={{ height: 64, fontSize: '1.7rem', fontWeight: 700 }} onClick={() => put(d)} disabled={over}>{d}</button>
            ))}
          </div>
          <button className="btn" onClick={() => put(0)} disabled={over}>Erase</button>
          <button className="btn" onClick={check} disabled={over}>Check</button>
          <button className="btn quiet" disabled={over}
            onClick={() => { setOver(true); setCells(game.solution); onDone('down', 'Here is the finished grid. The next one will be a little gentler.', { delay: 2200, final: true }); }}>
            Show solution
          </button>
        </div>
      </div>
    </Board>
  );
}
