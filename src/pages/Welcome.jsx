import { useState } from 'react';
import { useApp } from '../state.jsx';

export default function Welcome() {
  const { createProfile, setSetting, data } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const s = data.settings;

  if (step === 0) {
    return (
      <div className="page">
        <div className="welcome fadein">
          <img src="/logo.svg" alt="Mighty Minds logo" />
          <h1>Welcome to Mighty Minds</h1>
          <p style={{ fontSize: '1.25rem' }} className="muted">
            A calm daily workout for your mind: about 10 minutes of puzzles a day.
            Go at your own pace. Missing a day is okay.
          </p>
          <button className="btn primary big" onClick={() => setStep(1)} autoFocus>Get started</button>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="page">
        <form className="welcome fadein" onSubmit={(e) => { e.preventDefault(); if (name.trim()) setStep(2); }}>
          <h1>What should we call you?</h1>
          <p className="muted" style={{ fontSize: '1.1rem' }}>Your first name or a nickname is fine. It stays on this device.</p>
          <label style={{ width: '100%' }}>
            <span className="sr-only" style={{ position: 'absolute', left: -9999 }}>Your name</span>
            <input className="text" value={name} onChange={(e) => setName(e.target.value.slice(0, 30))} autoFocus
              placeholder="Your name" autoComplete="given-name" />
          </label>
          <button className="btn primary big" type="submit" disabled={!name.trim()}>Next</button>
        </form>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="welcome fadein" style={{ maxWidth: 760 }}>
        <h1>Let's make it comfortable</h1>
        <p className="muted" style={{ fontSize: '1.1rem' }}>You can change these any time in Comfort settings.</p>
        <div className="card" style={{ width: '100%', textAlign: 'left' }}>
          <div className="setting">
            <div className="label"><b>Text size</b><span>How big the words look</span></div>
            <div className="choices">
              {[['normal', 'Normal'], ['large', 'Large'], ['xlarge', 'Extra large']].map(([v, l]) => (
                <button key={v} className={`choice ${s.textSize === v ? 'on' : ''}`} onClick={() => setSetting('textSize', v)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="setting">
            <div className="label"><b>Calm mode</b><span>No movement effects and no sounds</span></div>
            <div className="choices">
              <button className={`choice ${!s.calm ? 'on' : ''}`} onClick={() => setSetting('calm', false)}>Off</button>
              <button className={`choice ${s.calm ? 'on' : ''}`} onClick={() => setSetting('calm', true)}>On</button>
            </div>
          </div>
          <div className="setting">
            <div className="label"><b>Read to me</b><span>Adds a button that reads instructions out loud</span></div>
            <div className="choices">
              <button className={`choice ${!s.readAloud ? 'on' : ''}`} onClick={() => setSetting('readAloud', false)}>Off</button>
              <button className={`choice ${s.readAloud ? 'on' : ''}`} onClick={() => setSetting('readAloud', true)}>On</button>
            </div>
          </div>
        </div>
        <button className="btn primary big" onClick={() => { createProfile(name); window.location.hash = '#/today'; }}>Start my first day</button>
      </div>
    </div>
  );
}
