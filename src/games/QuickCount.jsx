import { useMemo, useState } from 'react';
import { makeRng, pick, shuffle } from '../engine/random.js';
import { useRounds, Numpad, useSpace, Board } from './shared.jsx';
import { Shape, SHAPES, COLOR_NAMES } from './symbols.jsx';

export const howTo = [
  'Count how many of one kind of symbol are on the board, for example every blue circle.',
  'At lower levels you can tap symbols to mark them as you count.',
  'Type your answer on the keypad and tap Check.',
];

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { total: Math.round(8 + (l - 1) * 2.3), target: Math.min(14, 2 + Math.floor((l - 1) * 0.6)), similar: Math.min(0.8, l * 0.045), marking: l < 10 };
}

export function judgeCount(answer, actual) {
  const d = Math.abs(answer - actual);
  return d === 0 ? 'up' : d === 1 ? 'hold' : 'down';
}

export default function QuickCount(props) {
  const r = useRounds({ ...props, maxRounds: 4 });
  if (r.breakScreen) return r.breakScreen;
  return <Field key={r.key} level={r.lvl} seed={`${props.seed}|qc|${r.round}`} onDone={r.endRound} label={`Board ${r.round + 1} of 4`} />;
}

function Field({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const board = useMemo(() => {
    const rng = makeRng(seed);
    const shapes = SHAPES.slice(0, 7);
    const target = { shape: pick(shapes, rng), color: pick(COLOR_NAMES.slice(0, 5), rng) };
    const items = Array.from({ length: spec.target }, () => ({ ...target, t: true }));
    while (items.length < spec.total) {
      const sim = rng() < spec.similar;
      items.push(sim && rng() < 0.5
        ? { shape: target.shape, color: pick(COLOR_NAMES.filter((c) => c !== target.color), rng), t: false }
        : sim ? { shape: pick(shapes.filter((s) => s !== target.shape), rng), color: target.color, t: false }
          : { shape: pick(shapes.filter((s) => s !== target.shape), rng), color: pick(COLOR_NAMES.filter((c) => c !== target.color), rng), t: false });
    }
    const cols = Math.ceil(Math.sqrt(items.length * 1.7));
    const rows = Math.ceil(items.length / cols);
    const cells = shuffle([...Array(cols * rows).keys()], rng);
    return { target, cols, rows, items: shuffle(items, rng).map((it, i) => ({ ...it, cell: cells[i], rot: Math.floor(rng() * 7) * 10 - 30, jx: rng() - 0.5, jy: rng() - 0.5 })) };
  }, [seed, spec.total, spec.target, spec.similar]);
  const [marks, setMarks] = useState(() => new Set());
  const [entry, setEntry] = useState('');
  const [over, setOver] = useState(false);
  const [ref, space] = useSpace();
  const actual = board.items.filter((i) => i.t).length;

  const check = () => {
    if (!entry || over) return;
    setOver(true);
    const n = Number(entry);
    onDone(judgeCount(n, actual), n === actual ? `Exactly right: ${actual}.` : `There were ${actual}. You said ${n}.`, { delay: 1300 });
  };

  const cell = Math.floor(Math.min((space.w - 280) / board.cols, space.h / board.rows, 90));
  return (
    <div className="row" style={{ width: '100%', flex: 1, minHeight: 0, alignItems: 'stretch', flexWrap: 'nowrap', gap: 24 }}>
      <Board innerRef={ref}>
        <div style={{ position: 'relative', width: cell * board.cols, height: cell * board.rows }}>
          {board.items.map((it, i) => {
            const r = Math.floor(it.cell / board.cols), c = it.cell % board.cols;
            const marked = marks.has(i);
            const reveal = over && it.t;
            return (
              <button key={i} className="tile" aria-label={`${it.color} ${it.shape}`}
                onClick={() => { if (!spec.marking || over) return; const m = new Set(marks); if (marked) m.delete(i); else m.add(i); setMarks(m); }}
                style={{ position: 'absolute', left: c * cell + it.jx * cell * 0.15, top: r * cell + it.jy * cell * 0.15, width: cell, height: cell,
                  border: reveal ? '3px solid var(--good)' : marked ? '3px solid var(--ink)' : '3px solid transparent', background: 'transparent', borderRadius: '50%',
                  cursor: spec.marking ? 'pointer' : 'default' }}>
                <Shape shape={it.shape} color={it.color} size={cell * 0.72} rot={it.rot} />
              </button>
            );
          })}
        </div>
      </Board>
      <div className="stack" style={{ alignItems: 'center', gap: 14, width: 260, alignSelf: 'center' }}>
        <p className="prompt small">{label}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <span>How many</span>
          <Shape shape={board.target.shape} color={board.target.color} size={48} />
          <span>?</span>
        </div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '2.6rem', fontWeight: 600, minHeight: '1.3em' }}>{entry || ' '}</div>
        <Numpad disabled={over} onDigit={(d) => setEntry((e) => (e.length < 2 ? e + d : e))} onBack={() => setEntry((e) => e.slice(0, -1))} onEnter={check} enterLabel="Check" />
      </div>
    </div>
  );
}
