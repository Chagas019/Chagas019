import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { api } from './api.js';
import Icon from './components/Icon.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewStream from './pages/NewStream.jsx';
import StreamDetail from './pages/StreamDetail.jsx';
import Clips from './pages/Clips.jsx';
import Editor from './pages/Editor.jsx';
import Library from './pages/Library.jsx';
import Integrations from './pages/Integrations.jsx';

const NAV = [
  ['/', 'dashboard', 'Dashboard'],
  ['/nova', 'plus', 'Nova transmissão'],
  ['/cortes', 'clips', 'Central de cortes'],
  ['/biblioteca', 'library', 'Biblioteca'],
  ['/integracoes', 'plug', 'Integrações'],
];

export default function App() {
  const [user, setUser] = useState(undefined);
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { api('/api/auth/me').then(setUser).catch(() => setUser(null)); }, []);
  useEffect(() => setOpen(false), [loc.pathname]);

  if (user === undefined) return <div style={{ display: 'grid', placeItems: 'center', height: '100vh' }}><span className="spin" /></div>;
  if (!user) return <Login onLogin={setUser} />;

  const logout = async () => { await api('/api/auth/logout', { method: 'POST' }); setUser(null); };
  return (
    <div className="app">
      <div className="mobilebar">
        <button className="btn sm ghost" onClick={() => setOpen(true)} aria-label="Abrir menu"><Icon name="menu" /></button>
        <b>LIVE CLIP AI</b><span style={{ width: 36 }} />
      </div>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><div className="logo"><Icon name="play" fill size={14} /></div><div>LIVE CLIP AI<small>Editor de cortes com IA</small></div></div>
        <nav className="nav">
          {NAV.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === '/'}><Icon name={icon} />{label}</NavLink>)}
        </nav>
        <div className="spacer" />
        <div className="userbox">
          <div style={{ minWidth: 0 }}><div style={{ fontWeight: 600 }}>{user.name}</div><div className="dim small" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div></div>
          <button className="btn sm ghost" onClick={logout} title="Sair" aria-label="Sair"><Icon name="logout" /></button>
        </div>
      </aside>
      {open && <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 35, background: 'rgba(0,0,0,.4)' }} />}
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/nova" element={<NewStream />} />
          <Route path="/live/:id" element={<StreamDetail />} />
          <Route path="/cortes" element={<Clips />} />
          <Route path="/cortes/:id" element={<Editor />} />
          <Route path="/biblioteca" element={<Library />} />
          <Route path="/integracoes" element={<Integrations />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
