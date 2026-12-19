import { useEffect } from 'react';
import { useApp, finishedDays } from '../state.jsx';
import { byId, AREAS, BUILT } from '../config/activities.js';
import { TRACKS } from '../config/tracks.js';
import { addDays, daysBetween } from '../engine/random.js';
import { Garden } from '../components/common.jsx';
import { go } from '../App.jsx';

const ROLE = { warmup: 'Warm-up', main: 'Main', cooldown: 'Cool-down' };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const { data, day, slots, date, ensureDay, setLighter } = useApp();

  useEffect(() => { if (!day) ensureDay(); }, [day, ensureDay]);
  if (!day) return null;

  const done = new Set(day.done);
  const nextSlot = slots.find((s) => !done.has(s.activityId));
  const allDone = !nextSlot;
  const finished = finishedDays(data);
  const prettyDate = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const firstDay = daysBetween(data.profile.startDate, date) === 0;

  return (
    <main className="page">
      <section className="hello">
        <h1>{greeting()}, {data.profile.name}</h1>
        <p>{prettyDate}. {allDone ? "You've finished today's workout. Lovely work." : firstDay
          ? "Here's your first workout. Everything starts easy and grows with you."
          : `Here's today's workout: ${slots.length} activities, about ${slots.length * 2} minutes.`}</p>
      </section>

      {data.settings.dev && <DevPanel />}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)', gap: 22 }} className="today-grid">
        <section className="card stack">
          <div className="row">
            <h2 style={{ fontSize: '1.4rem' }}>Today's workout</h2>
            <span className="spacer" />
            {!allDone && (
              <button className="btn quiet" onClick={() => setLighter(!day.lighter)} aria-pressed={day.lighter}>
                {day.lighter ? 'Back to a full day' : 'Lighter day'}
              </button>
            )}
          </div>
          {day.lighter && <p className="muted">A lighter day: three easier activities. Your levels won't change today.</p>}
          <div className="plan">
            {slots.map((s, i) => {
              const a = byId[s.activityId];
              const isDone = done.has(s.activityId);
              const isNext = nextSlot === s;
              return (
                <div key={s.activityId} className={`slot ${isDone ? 'done' : ''} ${isNext ? 'next' : ''}`}>
                  <div className="badge" style={{ background: isDone ? 'var(--good)' : AREAS[a.area].color }} aria-hidden="true">
                    {isDone ? '✓' : i + 1}
                  </div>
                  <div>
                    <div className="role">{ROLE[s.role]}<span className="area"> · {AREAS[a.area].name}</span></div>
                    <div className="name">{a.name}</div>
                  </div>
                  {isDone ? <span className="check">Done</span> : (
                    <button className={`btn ${isNext ? 'primary' : 'quiet'}`} style={{ marginLeft: 'auto' }}
                      onClick={() => go(`play/${s.activityId}`)}>
                      {isNext ? 'Start' : 'Play'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {!allDone && (
            <button className="btn primary big" onClick={() => go(`play/${nextSlot.activityId}`)}>
              {day.done.length ? 'Keep going' : "Start today's workout"}
            </button>
          )}
        </section>

        <section className="stack">
          <div className="card stack">
            <h2 style={{ fontSize: '1.3rem' }}>This week</h2>
            <Week date={date} finished={finished} />
            <p className="muted" style={{ fontSize: '0.95rem' }}>Missing a day is okay. Come back whenever you like.</p>
          </div>
          <div className="card stack">
            <h2 style={{ fontSize: '1.3rem' }}>Your garden</h2>
            <Garden count={finished.length} width={420} height={150} />
            <p className="muted" style={{ fontSize: '0.95rem' }}>
              {finished.length ? `${finished.length} ${finished.length === 1 ? 'flower' : 'flowers'} so far. A new one grows each day you finish.` : 'A flower grows each day you finish your workout.'}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function Week({ date, finished }) {
  // Monday to Sunday of this week.
  const d = new Date();
  const mondayOffset = (d.getDay() + 6) % 7;
  const monday = addDays(date, -mondayOffset);
  const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const set = new Set(finished);
  return (
    <div className="week" aria-label="Days finished this week">
      {names.map((n, i) => {
        const k = addDays(monday, i);
        const on = set.has(k);
        return (
          <div key={n} className={`dot ${on ? 'on' : ''} ${k === date ? 'today' : ''}`}>
            <span aria-hidden="true">{on ? '🌼' : ''}</span>
            {n}
          </div>
        );
      })}
    </div>
  );
}

function DevPanel() {
  const { data, newWorkout, setTrackLevel } = useApp();
  return (
    <section className="card stack devpanel">
      <div className="row">
        <h2 style={{ fontSize: '1.3rem' }}>Developer mode</h2>
        <span className="muted" style={{ fontSize: '0.9rem' }}>Tap the logo 5 times to hide this.</span>
        <span className="spacer" />
        <button className="btn" onClick={newWorkout}>New workout for today</button>
      </div>
      {BUILT.map((a) => {
        const tr = a.tracks[0];
        const lvl = tr ? data.levels[tr]?.level || 1 : null;
        return (
          <div key={a.id} className="row" style={{ gap: 10 }}>
            <b style={{ width: 170 }}>{a.name}</b>
            {tr ? (
              <>
                <button className="choice" onClick={() => setTrackLevel(tr, lvl - 1)} aria-label="Level down">−</button>
                <span style={{ width: 260, textAlign: 'center' }}>Level {lvl} <span className="muted">({TRACKS.find((t) => t.id === tr).name})</span></span>
                <button className="choice" onClick={() => setTrackLevel(tr, lvl + 1)} aria-label="Level up">+</button>
                <button className="choice" onClick={() => setTrackLevel(tr, 20)}>20</button>
              </>
            ) : <span className="muted" style={{ width: 330 }}>No levels (relax puzzle)</span>}
            <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => go(`play/${a.id}`)}>Play</button>
          </div>
        );
      })}
    </section>
  );
}
