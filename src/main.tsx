import { ClipboardCheck, FlaskConical, House, LayoutDashboard, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { StrictMode, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, NavLink, Link, Navigate, useLocation } from 'react-router-dom';
import { dateKey, makeDemo, updateEntry } from './compass';
import type { Answers, Journal, Routine } from './compass';
import { useLocalData } from './storage';
import { Brand, Home } from './ui';
import { Dashboard, EmptyRoutine } from './dashboard';
import { Setup } from './setup';
import { CheckInPage } from './checkin';
import './styles.css';

function Navigation({ demo, mobile = false }: { demo: boolean; mobile?: boolean }) {
  const items = [
    { path: '/', label: 'Home', icon: House },
    { path: demo ? '/demo/progress' : '/progress', label: 'Progress', icon: LayoutDashboard },
    { path: demo ? '/demo/check-in' : '/check-in', label: 'Check-in', icon: ClipboardCheck },
    { path: '/setup', label: 'My routine', icon: SlidersHorizontal },
  ];
  return <nav className={mobile ? 'mobile-nav' : 'side-nav'} aria-label={mobile ? 'Mobile navigation' : 'Routine navigation'}>
    {items.map(({ path, label, icon: Icon }) => <NavLink end to={path} key={label}><Icon size={19} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
  </nav>;
}

function AppFrame({ demo, onReset, children, saved }: { demo: boolean; onReset: () => void; children: ReactNode; saved: boolean }) {
  return <div className="app-shell">
    <aside className="sidebar">
      <Brand />
      <Navigation demo={demo} />
      <Link className="side-demo" to={demo ? '/progress' : '/demo/progress'}><FlaskConical size={18} /> {demo ? 'Exit demo' : 'Explore live demo'}</Link>
      <p>Independent educational prototype inspired by Be Bodywise.</p>
    </aside>
    <div className="app-body">
      <header className="mobile-header"><Brand /><Link to={demo ? '/progress' : '/demo/progress'} className="button button-outline compact">{demo ? 'Exit demo' : 'Try demo'}</Link></header>
      <main id="main" className="app-main">
        {demo && <div className="demo-banner" aria-label="Demo mode">
          <FlaskConical size={21} strokeWidth={1.8} />
          <div><strong>Demo mode</strong><p>14 days of fictional sample data. Try reporting irritation to see the Compass respond.</p></div>
          <button className="button button-outline compact" onClick={onReset}><RotateCcw size={15} /> Reset demo</button>
        </div>}
        {!saved && <p className="storage-warning" role="alert">This browser blocked local saving. Your changes will last until you close or reload this page.</p>}
        {children}
        <footer className="app-footer">Independent educational prototype inspired by Be Bodywise. Guidance is educational and does not provide a diagnosis.</footer>
      </main>
    </div>
    <Navigation demo={demo} mobile />
  </div>;
}

function App() {
  const location = useLocation();
  const [today, setToday] = useState(() => dateKey());
  const [journal, saveJournal, journalSaved] = useLocalData<Journal>('bodywise-compass-journal-v1', { routines: {} });
  const [demoRoutine, saveDemo, demoSaved] = useLocalData<Routine>('bodywise-compass-demo-v1', makeDemo(today));
  const demo = location.pathname.startsWith('/demo/');
  const activeRoutine = journal.active ? journal.routines[journal.active] : undefined;
  const routine = demo ? demoRoutine : activeRoutine;
  const saved = demo ? demoSaved : journalSaved;

  useEffect(() => {
    const refreshDate = () => setToday(dateKey());
    const timer = window.setInterval(refreshDate, 30_000);
    document.addEventListener('visibilitychange', refreshDate);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshDate);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById('main')?.setAttribute('tabindex', '-1');
    document.title = `${demo ? 'Demo · ' : ''}BodyWise Compass`;
  }, [location.pathname, demo]);

  function saveRoutine(next: Routine) {
    saveJournal({ active: next.productId, routines: { ...journal.routines, [next.productId]: next } });
  }

  function saveAnswer(answer: Answers) {
    if (!routine) return;
    const next = { ...routine, entries: updateEntry(routine.entries, today, answer) };
    if (demo) saveDemo(next);
    else saveRoutine(next);
  }

  if (location.pathname === '/') return <><a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a><Home startTo={activeRoutine ? '/progress' : '/setup'} /><Navigation demo={false} mobile /></>;
  if (location.pathname === '/demo') return <Navigate to="/demo/progress" replace />;
  if (!['/setup', '/progress', '/check-in', '/demo/progress', '/demo/check-in'].includes(location.pathname)) return <Navigate to="/" replace />;

  const checkIn = location.pathname.endsWith('/check-in');
  let page;
  if (location.pathname === '/setup') page = <Setup key={location.search} journal={journal} today={today} onSave={saveRoutine} />;
  else if (!routine) page = <EmptyRoutine checkIn={checkIn} />;
  else if (checkIn) page = <CheckInPage routine={routine} today={today} onAnswer={saveAnswer} saved={saved} demo={demo} />;
  else page = <Dashboard routine={routine} today={today} demo={demo} />;

  return <>
    <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
    <AppFrame demo={demo} saved={saved} onReset={() => saveDemo(makeDemo(today))}>{page}</AppFrame>
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>);
