import { useApp, finishedDays } from '../state.jsx';
import { TRACKS, MAX_LEVEL } from '../config/tracks.js';
import { byId, BUILT } from '../config/activities.js';

export default function Levels() {
  const { data } = useApp();
  const plays = {};
  for (const h of data.history) plays[h.activityId] = (plays[h.activityId] || 0) + 1;
  const daysActive = new Set(data.history.map((h) => h.date)).size;
  const fullDays = finishedDays(data).length;
  const favorite = Object.entries(plays).sort((a, b) => b[1] - a[1])[0];
  const tried = BUILT.filter((a) => plays[a.id]).length;

  return (
    <main className="page">
      <section className="hello">
        <h1>My progress</h1>
        <p>Each kind of puzzle has its own level from 1 to {MAX_LEVEL}. Puzzles step up as you go, and ease off if they start to
          feel like too much. You see the highest level you have reached.</p>
      </section>

      <section className="card stats">
        <div className="stat"><b>{data.history.length}</b><span>activities played</span></div>
        <div className="stat"><b>{daysActive}</b><span>{daysActive === 1 ? 'day' : 'days'} active · {fullDays} full workouts</span></div>
        <div className="stat"><b>{tried} of {BUILT.length}</b><span>activities tried{favorite ? ` · most played: ${byId[favorite[0]].name}` : ''}</span></div>
      </section>

      <section className="card levels">
        <h2 style={{ fontSize: '1.35rem' }}>Levels</h2>
        {TRACKS.map((t) => {
          const best = data.levels[t.id]?.best;
          const names = BUILT.filter((a) => a.tracks.includes(t.id)).map((a) => a.name).join(', ') || t.games;
          return (
            <div key={t.id} className={`levelrow ${best ? '' : 'off'}`}>
              <div>
                <div className="lname">{t.name}</div>
                <div className="lgames">{names}</div>
              </div>
              <div className="bar" role="img" aria-label={best ? `Level ${best} of ${MAX_LEVEL}` : 'Not started yet'}>
                <div style={{ width: `${((best || 0) / MAX_LEVEL) * 100}%` }} />
              </div>
              <div className="lnum">{best ? `Level ${best}` : 'Not started'}</div>
            </div>
          );
        })}
      </section>
      <p className="muted center">Levels are here to keep each puzzle at a good challenge for you. They are not a test.</p>
    </main>
  );
}
