import { useApp } from '../state.jsx';
import { TRACKS, MAX_LEVEL } from '../config/tracks.js';

export default function Levels() {
  const { data } = useApp();
  return (
    <main className="page">
      <section className="hello">
        <h1>My levels</h1>
        <p>Each kind of puzzle has its own level, from 1 to {MAX_LEVEL}. Puzzles get a little harder as you go, and
          easier again if they start to feel like too much. Here you see the highest level you've reached.</p>
      </section>
      <section className="card levels">
        {TRACKS.map((t) => {
          const best = data.levels[t.id]?.best;
          return (
            <div key={t.id} className={`levelrow ${best ? '' : 'off'}`}>
              <div>
                <div className="lname">{t.name}</div>
                <div className="lgames">{t.games}</div>
              </div>
              <div className="bar" role="img" aria-label={best ? `Level ${best} of ${MAX_LEVEL}` : 'Not started yet'}>
                <div style={{ width: `${((best || 0) / MAX_LEVEL) * 100}%` }} />
              </div>
              <div className="lnum">{best ? `Level ${best}` : 'Not started'}</div>
            </div>
          );
        })}
      </section>
      <p className="muted center">Levels are just for fun and to keep puzzles at a good challenge for you. They are not a test.</p>
    </main>
  );
}
