import { useApp, finishedDays } from '../state.jsx';
import { Garden } from '../components/common.jsx';
import { go } from '../App.jsx';

export default function Done() {
  const { data } = useApp();
  const count = finishedDays(data).length;
  return (
    <div className="app">
      <main className="page" style={{ justifyContent: 'center' }}>
        <div className="welcome fadein" style={{ maxWidth: 760 }}>
          <img src="/logo.svg" alt="" />
          <h1>That's today done, {data.profile.name}!</h1>
          <p style={{ fontSize: '1.2rem' }} className="muted">
            A new flower has grown in your garden. See you tomorrow, or whenever suits you.
          </p>
          <div className="card" style={{ width: '100%' }}>
            <Garden count={count} />
          </div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn primary big" onClick={() => go('today')} autoFocus>Back to Today</button>
            <button className="btn big" onClick={() => go('levels')}>See my levels</button>
          </div>
        </div>
      </main>
    </div>
  );
}
