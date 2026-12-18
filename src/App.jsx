import { useEffect, useState } from 'react';
import { useApp } from './state.jsx';
import Welcome from './pages/Welcome.jsx';
import Today from './pages/Today.jsx';
import Activity from './pages/Activity.jsx';
import Levels from './pages/Levels.jsx';
import Settings from './pages/Settings.jsx';
import Done from './pages/Done.jsx';

function useRoute() {
  const read = () => (window.location.hash.replace(/^#\/?/, '') || 'today').split('/');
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
  const { data } = useApp();
  const [page, arg] = useRoute();

  if (!data.profile) return <Welcome />;
  if (page === 'play' && arg) return <Activity key={arg} activityId={arg} />;
  if (page === 'done') return <Done />;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/logo.svg" alt="" />
          Mighty Minds
        </div>
        <nav aria-label="Main">
          <NavBtn to="today" page={page}>Today</NavBtn>
          <NavBtn to="levels" page={page}>My levels</NavBtn>
          <NavBtn to="settings" page={page}>Comfort settings</NavBtn>
        </nav>
      </header>
      {page === 'levels' ? <Levels /> : page === 'settings' ? <Settings /> : <Today />}
    </div>
  );
}

function NavBtn({ to, page, children }) {
  const active = page === to || (to === 'today' && !['levels', 'settings'].includes(page));
  return (
    <button className={`navbtn ${active ? 'active' : ''}`} onClick={() => go(to)} aria-current={active ? 'page' : undefined}>
      {children}
    </button>
  );
}
