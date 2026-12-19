import { useMemo, useState } from 'react';
import { makeRng, shuffle } from '../engine/random.js';
import { useRounds } from './shared.jsx';

export const howTo = [
  'You will see a shopping list. Read it through and try to remember it, then tap I\'ve got it.',
  'At higher levels there is a quick in-between question first.',
  'Then pick every item that was on your list from the shelf, and tap Check.',
];

// Grouped so distractors can come from the same aisle at higher levels.
const AISLES = {
  produce: ['apples', 'bananas', 'carrots', 'grapes', 'lemons', 'lettuce', 'onions', 'oranges', 'pears', 'peppers', 'potatoes', 'spinach', 'tomatoes', 'celery', 'mushrooms', 'avocados'],
  dairy: ['butter', 'cheddar', 'cream', 'eggs', 'milk', 'yogurt', 'sour cream', 'cottage cheese', 'parmesan', 'swiss cheese'],
  bakery: ['bagels', 'bread', 'muffins', 'rolls', 'tortillas', 'croissants', 'pita', 'crackers'],
  pantry: ['coffee', 'flour', 'honey', 'jam', 'oatmeal', 'olive oil', 'pasta', 'peanut butter', 'rice', 'sugar', 'tea', 'cereal', 'soup', 'beans', 'vinegar', 'salt'],
  meat: ['bacon', 'chicken', 'ground beef', 'ham', 'salmon', 'shrimp', 'turkey', 'pork chops', 'tuna', 'sausage'],
  home: ['batteries', 'dish soap', 'foil', 'light bulbs', 'napkins', 'paper towels', 'shampoo', 'soap', 'sponges', 'toothpaste', 'trash bags', 'tissues'],
};
const ALL = Object.values(AISLES).flat();
const aisleOf = Object.fromEntries(Object.entries(AISLES).flatMap(([a, items]) => items.map((i) => [i, a])));

export function specFor(level) {
  const l = Math.min(20, Math.max(1, level));
  return { items: Math.min(14, 3 + Math.floor((l - 1) * 0.6)), extra: l <= 5 ? 1 : 1.3, sameAisle: l >= 8, interlude: l >= 10 };
}

export function judgeList(listSize, hits, falseAlarms) {
  const errors = listSize - hits + falseAlarms;
  return errors === 0 ? 'up' : errors <= 1 ? 'hold' : 'down';
}

export default function GroceryList(props) {
  const r = useRounds({ ...props, maxRounds: 3 });
  if (r.breakScreen) return r.breakScreen;
  return <Round key={r.key} level={r.lvl} seed={`${props.seed}|gl|${r.round}`} onDone={r.endRound} label={`List ${r.round + 1} of 3`} />;
}

function Round({ level, seed, onDone, label }) {
  const spec = specFor(level);
  const game = useMemo(() => {
    const rng = makeRng(seed);
    const list = shuffle(ALL, rng).slice(0, spec.items);
    const want = Math.round(spec.items * spec.extra) + 2;
    let pool = ALL.filter((i) => !list.includes(i));
    if (spec.sameAisle) {
      const aisles = new Set(list.map((i) => aisleOf[i]));
      const near = pool.filter((i) => aisles.has(aisleOf[i]));
      pool = [...shuffle(near, rng), ...shuffle(pool.filter((i) => !aisles.has(aisleOf[i])), rng)];
    } else pool = shuffle(pool, rng);
    const shelf = shuffle([...list, ...pool.slice(0, want)], rng);
    const a = 12 + Math.floor(rng() * 80), b = 12 + Math.floor(rng() * 80);
    return { list, shelf, quiz: { a, b: a === b ? b + 7 : b } };
  }, [seed, spec.items, spec.extra, spec.sameAisle]);
  const [mode, setMode] = useState('study');
  const [picked, setPicked] = useState(() => new Set());

  const check = () => {
    setMode('over');
    const hits = game.list.filter((i) => picked.has(i)).length;
    const fa = [...picked].filter((i) => !game.list.includes(i)).length;
    const missed = game.list.length - hits;
    onDone(judgeList(game.list.length, hits, fa),
      `${hits} of ${game.list.length} remembered${fa ? `, ${fa} extra` : ''}${missed ? `. Missed: ${game.list.filter((i) => !picked.has(i)).join(', ')}` : ''}.`,
      { delay: 1600 });
  };

  if (mode === 'study') {
    return (
      <div className="stack fadein" style={{ alignItems: 'center', gap: 18 }}>
        <p className="prompt small">{label} · {game.list.length} items</p>
        <div className="card" style={{ minWidth: 380, padding: '22px 34px', fontFamily: 'var(--serif)', fontSize: game.list.length > 8 ? '1.3rem' : '1.45rem',
          columnCount: game.list.length > 7 ? 2 : 1, columnGap: 48,
          backgroundImage: 'repeating-linear-gradient(#fff 0 2.05em, #e6e1d6 2.05em calc(2.05em + 1px))', lineHeight: '2.05em' }}>
          <div style={{ fontSize: '1.05rem', color: 'var(--muted)', fontFamily: 'Atkinson Hyperlegible', columnSpan: 'all' }}>Shopping list</div>
          {game.list.map((i) => <div key={i}>{i}</div>)}
        </div>
        <button className="btn primary big" onClick={() => setMode(spec.interlude ? 'quiz' : 'recall')} autoFocus>I've got it</button>
      </div>
    );
  }

  if (mode === 'quiz') {
    return (
      <div className="stack fadein" style={{ alignItems: 'center', gap: 22 }}>
        <p className="prompt">Quick question first: which number is bigger?</p>
        <div className="row">
          {[game.quiz.a, game.quiz.b].map((n) => (
            <button key={n} className="btn big" style={{ minWidth: 140, fontSize: '2rem' }} onClick={() => setMode('recall')}>{n}</button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="stack fadein" style={{ alignItems: 'center', gap: 16, width: '100%', maxWidth: 980 }}>
      <p className="prompt">Which of these were on your list? Selected: {picked.size}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10, width: '100%' }}>
        {game.shelf.map((item) => {
          const on = picked.has(item);
          const wasOn = game.list.includes(item);
          const showRight = mode === 'over' && wasOn;
          const showWrong = mode === 'over' && on && !wasOn;
          return (
            <button key={item} className="tile" disabled={mode === 'over'}
              onClick={() => { const p = new Set(picked); if (on) p.delete(item); else p.add(item); setPicked(p); }}
              aria-pressed={on}
              style={{
                minHeight: 60, padding: '0 10px', fontSize: '1.1rem', fontWeight: on ? 700 : 400,
                background: showRight ? 'var(--good-wash)' : on ? 'var(--purple-wash)' : '#fff',
                borderColor: showWrong ? 'var(--soft-red)' : showRight ? 'var(--good)' : on ? 'var(--purple)' : 'var(--line)',
                borderStyle: mode === 'over' && wasOn && !on ? 'dashed' : 'solid',
              }}>
              {item}
            </button>
          );
        })}
      </div>
      {mode === 'recall' && <button className="btn primary big" onClick={check} disabled={!picked.size}>Check</button>}
    </div>
  );
}
