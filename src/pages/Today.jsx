import { useEffect, useMemo } from 'react';
import { useApp, finishedDays } from '../state.jsx';
import { byId, AREAS, BUILT } from '../config/activities.js';
import { TRACKS } from '../config/tracks.js';
import { addDays, daysBetween } from '../engine/random.js';
import { Mosaic } from '../components/Mosaic.jsx';
import { go } from '../App.jsx';

const ROLE = { warmup: 'Warm-up', main: 'Main', cooldown: 'Cool-down' };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const { data, day, slots, date, ensureDay, setLighter } = useApp();

  useEffect(() => { ensureDay(); }, [day, ensureDay]);
  if (!day) return null;

  const done = new Set(day.done);
  const nextSlot = slots.find((s) => !done.has(s.activityId));
  const allDone = slots.length > 0 && !nextSlot;
  const prettyDate = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const firstDay = daysBetween(data.profile.startDate, date) === 0;
  const finished = finishedDays(data);
  const month = date.slice(0, 7);
  const monthCount = finished.filter((d) => d.startsWith(month)).length;
  const monthName = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: 'long' });

  return (
    <main className="page">
      <section className="hello">
        <h1>{greeting()}, {data.profile.name}</h1>
        <p>{prettyDate}. {allDone ? "Today's workout is complete." : firstDay
          ? 'Your first workout. Every puzzle starts gently and adjusts to you as you play.'
          : `${slots.length} activities today, about ${slots.length * 2} minutes.`}</p>
      </section>

      {data.settings.dev && <DevPanel />}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)', gap: 22, alignItems: 'start' }} className="today-grid">
        <section className="card stack">
          <div className="row">
            <h2 style={{ fontSize: '1.45rem' }}>Today's workout</h2>
            <span className="spacer" />
            {!allDone && (
              <button className="btn quiet" onClick={() => setLighter(!day.lighter)} aria-pressed={day.lighter}>
                {day.lighter ? 'Back to a full day' : 'Lighter day'}
              </button>
            )}
          </div>
          {day.lighter && <p className="muted">A lighter day: three activities, a little easier. Levels stay as they are today.</p>}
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
                  <div style={{ minWidth: 0 }}>
                    <div className="role">{ROLE[s.role]}<span className="area"> · {AREAS[a.area].name}</span></div>
                    <div className="name">{a.name}</div>
                    <div className="muted blurb" style={{ fontSize: '0.92rem' }}>{a.blurb}</div>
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
          {!allDone && nextSlot && (
            <button className="btn primary big" onClick={() => go(`play/${nextSlot.activityId}`)}>
              {day.done.length ? 'Continue' : "Start today's workout"}
            </button>
          )}
        </section>

        <section className="stack" style={{ gap: 22 }}>
          <HiveCard found={data.hive?.[date] || []} />
          <div className="card stack">
            <div className="row">
              <h2 style={{ fontSize: '1.3rem' }}>{monthName}'s picture</h2>
              <span className="spacer" />
              <span className="muted">{monthCount} of 30 tiles</span>
            </div>
            <Mosaic month={month} revealed={monthCount} />
            <Week date={date} finished={finished} />
            <p className="muted" style={{ fontSize: '0.92rem' }}>Each finished day reveals a tile. Missing a day is fine.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

function HiveCard({ found }) {
  return (
    <div className="card stack" style={{ gap: 10, background: '#fbf6e6', borderColor: '#eadcae' }}>
      <div className="row">
        <svg width="40" height="40" viewBox="-50 -50 100 100" aria-hidden="true">
          <polygon points="45,0 22.5,39 -22.5,39 -45,0 -22.5,-39 22.5,-39" fill="#e9b949" />
        </svg>
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>Letter Hive</h2>
          <span className="muted" style={{ fontSize: '0.92rem' }}>Today's shared puzzle, the same for everyone</span>
        </div>
      </div>
      <p>{found.length ? `${found.length} ${found.length === 1 ? 'word' : 'words'} found so far.` : 'Seven letters. How many words can you make?'}</p>
      <button className="btn primary" onClick={() => go('play/letter-hive')}>{found.length ? 'Keep going' : 'Play'}</button>
    </div>
  );
}

function Week({ date, finished }) {
  const d = new Date(`${date}T12:00:00`);
  const monday = addDays(date, -((d.getDay() + 6) % 7));
  const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const set = new Set(finished);
  return (
    <div className="week" aria-label="Days finished this week">
      {names.map((n, i) => {
        const k = addDays(monday, i);
        const on = set.has(k);
        return (
          <div key={n} className={`dot ${on ? 'on' : ''} ${k === date ? 'today' : ''}`}>
            <span aria-hidden="true">{on ? '✓' : ''}</span>
            {n}
          </div>
        );
      })}
    </div>
  );
}

function DevPanel() {
  const { data, slots, newWorkout, setTrackLevel, addToToday, removeFromToday } = useApp();
  const inToday = useMemo(() => new Set(slots.map((s) => s.activityId)), [slots]);
  const byArea = Object.keys(AREAS).map((area) => [area, BUILT.filter((a) => a.area === area)]);
  return (
    <details className="card stack devpanel" open>
      <summary style={{ cursor: 'pointer', fontFamily: 'var(--serif)', fontSize: '1.2rem', fontWeight: 600 }}>Developer tools</summary>
      <div className="row" style={{ marginTop: 10 }}>
        <h2 style={{ fontSize: '1.3rem' }}>Developer mode</h2>
        <span className="muted" style={{ fontSize: '0.9rem' }}>Tap the logo 5 times to hide. {BUILT.length} activities built.</span>
        <span className="spacer" />
        <button className="btn" onClick={newWorkout}>New random workout</button>
        <button className="btn" onClick={() => slots.forEach((s) => removeFromToday(s.activityId))}>Empty today</button>
      </div>
      {byArea.map(([area, list]) => (
        <div key={area} className="stack" style={{ gap: 8 }}>
          <b style={{ color: AREAS[area].color, marginTop: 6 }}>{AREAS[area].name}</b>
          {list.map((a) => {
            const tr = a.tracks[0];
            const lvl = tr ? data.levels[tr]?.level || 1 : null;
            const isIn = inToday.has(a.id);
            return (
              <div key={a.id} className="row devrow" style={{ gap: 10 }}>
                <b style={{ width: 190 }}>{a.name}</b>
                <button className={`choice ${isIn ? 'on' : ''}`} style={{ width: 210 }}
                  onClick={() => (isIn ? removeFromToday(a.id) : addToToday(a.id))}>
                  {isIn ? '✓ In today (remove)' : '+ Add to today'}
                </button>
                {tr ? (
                  <>
                    <button className="choice" onClick={() => setTrackLevel(tr, lvl - 1)} aria-label="Level down">−</button>
                    <span style={{ width: 230, textAlign: 'center' }}>Level {lvl} <span className="muted">({TRACKS.find((t) => t.id === tr).name})</span></span>
                    <button className="choice" onClick={() => setTrackLevel(tr, lvl + 1)} aria-label="Level up">+</button>
                    <button className="choice" onClick={() => setTrackLevel(tr, 20)}>20</button>
                  </>
                ) : <span className="muted" style={{ width: 380 }}>No levels</span>}
                <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => go(`play/${a.id}`)}>Play</button>
              </div>
            );
          })}
        </div>
      ))}
    </details>
  );
}
