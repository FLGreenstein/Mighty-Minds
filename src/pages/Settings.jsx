import { useState } from 'react';
import { useApp } from '../state.jsx';
import { BUILT } from '../config/activities.js';
import { exportData } from '../data/api.js';
import { Modal } from '../components/common.jsx';

function Choice({ label, help, value, options, onChange }) {
  return (
    <div className="setting">
      <div className="label"><b>{label}</b><span>{help}</span></div>
      <div className="choices">
        {options.map(([v, l]) => (
          <button key={String(v)} className={`choice ${value === v ? 'on' : ''}`} onClick={() => onChange(v)} aria-pressed={value === v}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

const ONOFF = [[false, 'Off'], [true, 'On']];

export default function Settings() {
  const { data, setSetting, togglePref, resetAll } = useApp();
  const s = data.settings;
  const [confirm, setConfirm] = useState(false);

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mighty-minds-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <main className="page">
      <section className="hello">
        <h1>Comfort settings</h1>
        <p>Make Mighty Minds feel right for you. Changes save straight away.</p>
      </section>

      <section className="card">
        <Choice label="Text size" help="How big the words look" value={s.textSize}
          options={[['normal', 'Normal'], ['large', 'Large'], ['xlarge', 'Extra large']]} onChange={(v) => setSetting('textSize', v)} />
        <Choice label="High contrast" help="Darker text and stronger outlines" value={s.contrast} options={ONOFF}
          onChange={(v) => setSetting('contrast', v)} />
        <Choice label="Calm mode" help="No movement effects and no sounds" value={s.calm} options={ONOFF}
          onChange={(v) => setSetting('calm', v)} />
        <Choice label="Read to me" help="Adds a button that reads instructions out loud" value={s.readAloud} options={ONOFF}
          onChange={(v) => setSetting('readAloud', v)} />
        <Choice label="Timers" help="Off means no clocks, ever. Today's activities have no timers either way." value={s.timers}
          options={ONOFF} onChange={(v) => setSetting('timers', v)} />
        <Choice label="Workout length" help="Takes effect from tomorrow's workout" value={s.sessionLength}
          options={[['short', '3 activities'], ['standard', '5 activities'], ['long', '6 activities']]}
          onChange={(v) => setSetting('sessionLength', v)} />
      </section>

      <section className="card">
        <h2 style={{ fontSize: '1.3rem', marginBottom: 6 }}>Activities</h2>
        <p className="muted" style={{ marginBottom: 8 }}>Favorites come up a bit more often. "Not for me" ones are never picked.</p>
        {BUILT.map((a) => {
          const fav = data.prefs.favorites.includes(a.id);
          const not = data.prefs.notForMe.includes(a.id);
          return (
            <div className="setting" key={a.id}>
              <div className="label"><b>{a.name}</b><span>{a.blurb}</span></div>
              <div className="choices">
                <button className={`choice ${fav ? 'on' : ''}`} onClick={() => togglePref('favorites', a.id)} aria-pressed={fav}>♥ Favorite</button>
                <button className={`choice ${not ? 'on' : ''}`} onClick={() => togglePref('notForMe', a.id)} aria-pressed={not}>Not for me</button>
              </div>
            </div>
          );
        })}
      </section>

      <section className="card">
        <h2 style={{ fontSize: '1.3rem', marginBottom: 6 }}>Your information</h2>
        <p className="muted" style={{ marginBottom: 14 }}>
          Everything is saved only on this device. No ads, no trackers, nothing sent anywhere.
        </p>
        <div className="row">
          <button className="btn" onClick={download}>Download my data</button>
          <button className="btn quiet" onClick={() => setConfirm(true)}>Start over</button>
        </div>
      </section>

      {confirm && (
        <Modal onClose={() => setConfirm(false)}>
          <h2>Start over?</h2>
          <p>This removes your name, levels, garden and settings from this device. It can't be undone.</p>
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn primary big" onClick={() => setConfirm(false)} autoFocus>Keep everything</button>
            <button className="btn big" onClick={() => { resetAll(); window.location.hash = '#/today'; }}>Yes, start over</button>
          </div>
        </Modal>
      )}
    </main>
  );
}
