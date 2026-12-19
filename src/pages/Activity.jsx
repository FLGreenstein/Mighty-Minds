import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../state.jsx';
import { byId, AREAS } from '../config/activities.js';
import { TRACKS } from '../config/tracks.js';
import { GAMES } from '../games/index.js';
import { Modal, ReadAloud } from '../components/common.jsx';
import { go } from '../App.jsx';

export default function Activity({ activityId }) {
  const app = useApp();
  const { data, day, slots, date, ensureDay, levelFor, reportRound, finishActivity, togglePref, setSetting } = app;
  const act = byId[activityId];
  const game = GAMES[activityId];
  const firstTime = !data.history.some((h) => h.activityId === activityId);
  const [showHelp, setShowHelp] = useState(firstTime);
  const [finished, setFinished] = useState(false);
  const startBest = useRef(Object.fromEntries((act?.tracks || []).map((t) => [t, data.levels[t]?.best || 0])));
  const [level] = useState(() => (act ? levelFor(activityId) : 1));

  useEffect(() => { if (!day) ensureDay(); }, [day, ensureDay]);

  const onRound = useCallback((outcome) => reportRound(activityId, outcome), [reportRound, activityId]);
  const onFinish = useCallback((summary) => {
    finishActivity(activityId, summary?.rounds || 1);
    setFinished(true);
  }, [finishActivity, activityId]);

  if (!act || !game) {
    return (
      <div className="page center">
        <p>That activity isn't ready yet.</p>
        <button className="btn primary" onClick={() => go('today')}>Back to Today</button>
      </div>
    );
  }

  const index = slots.findIndex((s) => s.activityId === activityId);
  const doneSet = new Set(day?.done || []);
  const nextSlot = slots.find((s) => !doneSet.has(s.activityId) && s.activityId !== activityId);
  const helpText = game.howTo.join(' ');
  const Game = game.Component;

  return (
    <div className="app" style={{ height: '100dvh', minHeight: 0 }}>
      <div className="playbar">
        <button className="btn quiet" onClick={() => go('today')}>← Today</button>
        <div>
          <h2>{act.name}</h2>
          <div className="step">{AREAS[act.area].name}{index >= 0 ? ` · ${index + 1} of ${slots.length}` : ''}</div>
        </div>
        <span className="spacer" />
        {!finished && <button className="btn" onClick={() => setShowHelp(true)}>How to play</button>}
      </div>

      <main className="playarea">
        {finished ? (
          <FinishPanel act={act} data={data} startBest={startBest.current} next={nextSlot}
            togglePref={togglePref} />
        ) : (
          !showHelp && (
            <Game key={activityId} level={level} onRound={onRound} onFinish={onFinish}
              seed={`${data.profile.id}|${date}`} settings={data.settings} setSetting={setSetting} />
          )
        )}
      </main>

      {showHelp && !finished && (
        <Modal onClose={() => setShowHelp(false)}>
          <h2>How to play {act.name}</h2>
          {game.howTo.map((p) => <p key={p}>{p}</p>)}
          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn primary big" onClick={() => setShowHelp(false)} autoFocus>
              {firstTime ? "Let's start" : 'Back to the game'}
            </button>
            <ReadAloud text={helpText} show={data.settings.readAloud} />
          </div>
        </Modal>
      )}
    </div>
  );
}

function FinishPanel({ act, data, startBest, next, togglePref }) {
  const isFav = data.prefs.favorites.includes(act.id);
  const isNot = data.prefs.notForMe.includes(act.id);
  const newBests = act.tracks
    .map((t) => ({ t, best: data.levels[t]?.best || 0 }))
    .filter(({ t, best }) => best > (startBest[t] || 0));

  return (
    <div className="finish fadein">
      <h2>Finished</h2>
      {newBests.map(({ t, best }) => (
        <p key={t} className="levelup">
          {TRACKS.find((x) => x.id === t).name}: new best, level {best}
        </p>
      ))}
      <div className="card" style={{ width: '100%' }}>
        <p style={{ marginBottom: 12 }}>How did you like {act.name}?</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className={`choice ${isFav ? 'on' : ''}`} onClick={() => togglePref('favorites', act.id)} aria-pressed={isFav}>
            ♥ A favorite
          </button>
          <button className={`choice ${isNot ? 'on' : ''}`} onClick={() => togglePref('notForMe', act.id)} aria-pressed={isNot}>
            Not for me
          </button>
        </div>
        {isNot && <p className="muted" style={{ marginTop: 10, fontSize: '0.95rem' }}>We won't pick this one for you again. You can undo this in Comfort settings.</p>}
      </div>
      {next ? (
        <button className="btn primary big" onClick={() => go(`play/${next.activityId}`)} autoFocus>
          Next: {byId[next.activityId].name}
        </button>
      ) : (
        <button className="btn primary big" onClick={() => go('done')} autoFocus>Finish today</button>
      )}
      <button className="btn quiet" onClick={() => go('today')}>Back to Today</button>
    </div>
  );
}
