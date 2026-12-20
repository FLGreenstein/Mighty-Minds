import { useEffect, useRef, useState } from 'react';
import { useApp } from './state.jsx';
import Welcome from './pages/Welcome.jsx';
import Today from './pages/Today.jsx';
import Activity from './pages/Activity.jsx';
import Levels from './pages/Levels.jsx';
import Settings from './pages/Settings.jsx';
import Done from './pages/Done.jsx';
import Site from './site/Site.jsx';

function useRoute() {
  const read = () => (window.location.hash.replace(/^#\/?/, '') || '').split('/');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const go = (path) => { window.location.hash = `#/${path}`; };

export default function App() {
  const { data, toggleDev } = useApp();
  const [page, arg] = useRoute();
  const taps = useRef([]);
  // Secret dev switch: tap the logo 5 times within 3 seconds.
  const tapLogo = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 3000), now];
    if (taps.current.length >= 5) { taps.current = []; toggleDev(); }
  };

  // Public site: everything about Mighty Minds. New visitors land here.
  if (page === 'about') return <Site page={arg || ''} />;
  if (!data.profile) return page === 'start' ? <Welcome /> : <Site page="" />;
  if (page === 'play' && arg) return <Activity key={arg} activityId={arg} />;
  if (page === 'done') return <Done />;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand" onClick={tapLogo} style={{ userSelect: 'none' }}>
          <img src="/logo.svg" alt="" />
          Mighty Minds
          {data.settings.dev && <span className="devtag">DEV</span>}
        </div>
        <nav aria-label="Main">
          <NavBtn to="today" page={page}>Today</NavBtn>
          <NavBtn to="levels" page={page}>My progress</NavBtn>
          <NavBtn to="settings" page={page}>Comfort settings</NavBtn>
          <NavBtn to="about" page={page}>About</NavBtn>
        </nav>
      </header>
      {page === 'levels' ? <Levels /> : page === 'settings' ? <Settings /> : <Today />}
    </div>
  );
}

function NavBtn({ to, page, children }) {
  const active = page === to || (to === 'today' && !['levels', 'settings', 'about'].includes(page));
  return (
    <button className={`navbtn ${active ? 'active' : ''}`} onClick={() => go(to)} aria-current={active ? 'page' : undefined}>
      {children}
    </button>
  );
}
