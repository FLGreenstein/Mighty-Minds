import { useApp, finishedDays } from '../state.jsx';
import { Mosaic } from '../components/Mosaic.jsx';
import { go } from '../App.jsx';

export default function Done() {
  const { data, date } = useApp();
  const month = date.slice(0, 7);
  const count = finishedDays(data).filter((d) => d.startsWith(month)).length;
  return (
    <div className="app">
      <main className="page" style={{ justifyContent: 'center' }}>
        <div className="welcome fadein" style={{ maxWidth: 760 }}>
          <h1>That's today's workout, {data.profile.name}.</h1>
          <p style={{ fontSize: '1.2rem' }} className="muted">
            Another tile of this month's picture is revealed: {count} of 30. See you tomorrow, or whenever suits you.
          </p>
          <div className="card" style={{ width: '100%', display: 'grid', placeItems: 'center' }}>
            <Mosaic month={month} revealed={count} width={640} />
          </div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn primary big" onClick={() => go('today')} autoFocus>Back to Today</button>
            <button className="btn big" onClick={() => go('levels')}>My progress</button>
          </div>
        </div>
      </main>
    </div>
  );
}
