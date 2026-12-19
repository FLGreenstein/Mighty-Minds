import { useMemo, useState } from 'react';
import { makeRng, shuffle, pick } from '../engine/random.js';
import { useRounds } from './shared.jsx';
import { RECIPES } from './content.js';

export const howTo = [
  'The steps for an everyday task have been mixed up.',
  'Tap the steps in the order you would do them. A step tapped too early simply stays put.',
  'More steps are mixed in as levels go up.',
];

export const stepsFor = (level) => Math.min(7, 3 + Math.floor((Math.max(1, level) - 1) / 4));
export const judgeRecipe = (errors) => (errors === 0 ? 'up' : errors <= 1 ? 'hold' : 'down');

export default function RecipeSteps(props) {
  const r = useRounds({ ...props, maxRounds: 2 });
  if (r.breakScreen) return r.breakScreen;
  return <Board key={r.key} level={r.lvl} seed={`${props.seed}|rs|${r.round}`} onDone={r.endRound} label={`Task ${r.round + 1} of 2`} />;
}

function Board({ level, seed, onDone, label }) {
  const game = useMemo(() => {
    const rng = makeRng(seed);
    const recipe = pick(RECIPES, rng);
    const n = stepsFor(level);
    // Keep the first and last steps so the task makes sense; pick the rest in order.
    const middle = shuffle(recipe.steps.slice(1, -1).map((s, i) => i), rng).slice(0, n - 2).sort((a, b) => a - b).map((i) => recipe.steps[i + 1]);
    const steps = [recipe.steps[0], ...middle, recipe.steps[recipe.steps.length - 1]];
    return { name: recipe.name, steps, tiles: shuffle(steps.map((s, i) => ({ s, i })), rng) };
  }, [level, seed]);
  const [done, setDone] = useState([]);
  const [errors, setErrors] = useState(0);
  const [wrong, setWrong] = useState(null);

  const tap = (t) => {
    if (done.includes(t.i)) return;
    if (t.i === done.length) {
      const d = [...done, t.i];
      setDone(d);
      if (d.length === game.steps.length) onDone(judgeRecipe(errors), `${game.steps.length} steps in order${errors ? `, ${errors} early ${errors === 1 ? 'tap' : 'taps'}` : ''}.`, { delay: 900 });
    } else {
      setErrors(errors + 1);
      setWrong(t.i);
      setTimeout(() => setWrong(null), 600);
    }
  };

  return (
    <div className="row fadein" style={{ gap: 40, alignItems: 'flex-start', flexWrap: 'nowrap', maxWidth: 1100 }}>
      <div className="stack" style={{ gap: 10, width: 470 }}>
        <p className="prompt small" style={{ textAlign: 'left' }}>{label}</p>
        <h2 style={{ fontSize: '1.8rem' }}>{game.name}</h2>
        <ol style={{ margin: 0, paddingLeft: 26, fontSize: '1.2rem', lineHeight: 1.7 }}>
          {done.map((i) => <li key={i}>{game.steps[i]}</li>)}
        </ol>
        {done.length < game.steps.length && <span className="muted">Step {done.length + 1}: tap it on the right</span>}
      </div>
      <div className="stack" style={{ gap: 10, width: 470 }}>
        {game.tiles.map((t) => (
          <button key={t.i} className="tile" onClick={() => tap(t)} disabled={done.includes(t.i)}
            style={{ minHeight: 60, padding: '10px 16px', justifyItems: 'start', textAlign: 'left', fontSize: '1.15rem',
              opacity: done.includes(t.i) ? 0.3 : 1, borderColor: wrong === t.i ? 'var(--soft-red)' : 'var(--line)',
              animation: wrong === t.i ? 'nudge 0.4s' : undefined }}>
            {t.s}
          </button>
        ))}
      </div>
    </div>
  );
}
