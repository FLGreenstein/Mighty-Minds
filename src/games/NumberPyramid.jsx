import { useMemo, useState } from 'react';
import { makePyramid } from './puzzleLogic.js';
import { useRounds, Numpad } from './shared.jsx';

export const howTo = [
  'Each block is the sum of the two blocks directly beneath it.',
  'Fill in the empty blocks. Tap a block, type the number, and tap Enter. Sometimes you will need to subtract to work backwards.',
  'There is no timer. Tap Check at any point to see mistakes.',
];

export function judgePyramid(checks, mistakes, gaveUp) {
  if (gaveUp) return 'down';
  return mistakes === 0 && checks <= 1 ? 'up' : 'hold';
}

export default function NumberPyramid(props) {
  const r = useRounds({ ...props, maxRounds: 3 });
  if (r.breakScreen) return r.breakScreen;
  return <Pyramid key={r.key} level={r.lvl} seed={`${props.seed}|np|${r.round}`} onDone={r.endRound} label={`Pyramid ${r.round + 1} of 3`} />;
}

function Pyramid({ level, seed, onDone, label }) {
  const game = useMemo(() => makePyramid(level, seed), [level, seed]);
  const [vals, setVals] = useState(() => game.puzzle.map((r) => r.map((v) => (v == null ? '' : String(v)))));
  const firstEmpty = () => { for (let r = 0; r < game.puzzle.length; r++) for (let i = 0; i < game.puzzle[r].length; i++) if (game.puzzle[r][i] == null) return [r, i]; return null; };
  const [sel, setSel] = useState(firstEmpty);
  const [bad, setBad] = useState(new Set());
  const [checks, setChecks] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [over, setOver] = useState(false);

  const edit = (fn) => {
    if (!sel || over) return;
    const [r, i] = sel;
    if (game.puzzle[r][i] != null) return;
    const v = vals.map((row) => [...row]);
    v[r][i] = fn(v[r][i]);
    setVals(v);
    const b = new Set(bad); b.delete(`${r}-${i}`); setBad(b);
    if (v.every((row, ri) => row.every((x, ii) => Number(x) === game.full[ri][ii] && x !== ''))) {
      setOver(true);
      onDone(judgePyramid(checks, mistakes, false), `Pyramid of ${game.full.length} rows complete.`);
    }
  };

  const moveNext = () => {
    const empties = [];
    game.puzzle.forEach((row, r) => row.forEach((x, i) => { if (x == null) empties.push([r, i]); }));
    const k = empties.findIndex(([r, i]) => sel && r === sel[0] && i === sel[1]);
    const nxt = empties.slice(k + 1).concat(empties.slice(0, k + 1)).find(([r, i]) => vals[r][i] === '');
    if (nxt) setSel(nxt);
  };

  const check = () => {
    const b = new Set();
    vals.forEach((row, r) => row.forEach((x, i) => { if (x !== '' && Number(x) !== game.full[r][i]) b.add(`${r}-${i}`); }));
    setBad(b);
    setChecks(checks + 1);
    setMistakes(mistakes + b.size);
  };

  const rows = [...vals.keys()].reverse(); // draw top row first
  const w = game.full.length >= 6 ? 84 : 96;

  return (
    <div className="row" style={{ gap: 48, flexWrap: 'nowrap', alignItems: 'center' }}>
      <div className="stack" style={{ alignItems: 'center', gap: 6 }}>
        <p className="prompt small" style={{ marginBottom: 8 }}>{label}</p>
        {rows.map((r) => (
          <div key={r} style={{ display: 'flex', gap: 6 }}>
            {vals[r].map((x, i) => {
              const given = game.puzzle[r][i] != null;
              const isSel = sel && sel[0] === r && sel[1] === i;
              return (
                <button key={i} className="tile" onClick={() => !given && setSel([r, i])}
                  aria-label={given ? `Block ${x}` : `Empty block${x ? `: ${x}` : ''}`}
                  style={{
                    width: w, height: 62, fontFamily: 'var(--serif)', fontSize: '1.7rem', fontWeight: given ? 700 : 400,
                    background: given ? '#efe9dc' : isSel ? '#f3dfa2' : bad.has(`${r}-${i}`) ? '#f7e1dc' : '#fff',
                    borderColor: isSel ? 'var(--gold-dark)' : 'var(--line)', borderWidth: isSel ? 3 : 2,
                    color: bad.has(`${r}-${i}`) ? 'var(--soft-red)' : given ? 'var(--ink)' : 'var(--purple)',
                    cursor: given ? 'default' : 'pointer',
                  }}>{x}</button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="stack" style={{ alignItems: 'center', gap: 12 }}>
        <Numpad disabled={over} onDigit={(d) => edit((x) => (x.length < 4 ? x + d : x))} onBack={() => edit((x) => x.slice(0, -1))}
          onEnter={moveNext} enterLabel="Next" />
        <div className="row">
          <button className="btn" onClick={check} disabled={over}>Check</button>
          <button className="btn quiet" disabled={over}
            onClick={() => { setOver(true); setVals(game.full.map((r) => r.map(String))); onDone('down', 'Here is the finished pyramid.', { delay: 2000, final: true }); }}>
            Show answer
          </button>
        </div>
      </div>
    </div>
  );
}
