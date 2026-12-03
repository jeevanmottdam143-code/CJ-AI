import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { SOCKET_URL } from '../services/api';

const NAV = [
  ['/', 'Dashboard', '🏠'],
  ['/assistant', 'AI Assistant', '🤖'],
  ['/student', 'Student', '🎓'],
  ['/career', 'Career', '💼'],
  ['/money', 'Money', '💰'],
  ['/info', 'Info Centre', '🌍'],
  ['/developer', 'Developer Hub', '💻'],
  ['/profile', 'Profile', '👤'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  // Real-time notifications from the server (Socket.IO)
  useEffect(() => {
    const socket = io(SOCKET_URL || undefined, { auth: { token: localStorage.getItem('cj_token') } });
    socket.on('notification', (d) => toast(d.message, 'success'));
    return () => socket.disconnect();
  }, [toast]);

  return (
    <div className="min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform dark:border-ink-700 dark:bg-ink-900 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center gap-2 px-2 text-xl font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-white">CJ</span> CJ AI
        </div>
        <nav className="flex-1 space-y-1">
          {NAV.map(([to, label, icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? 'bg-teal-600/10 text-teal-700 dark:text-teal-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-ink-800'
                }`
              }
            >
              <span aria-hidden>{icon}</span> {label}
            </NavLink>
          ))}
        </nav>
        <button className="btn-ghost w-full" onClick={logout}>Log out</button>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-slate-100/80 px-4 py-3 backdrop-blur dark:border-ink-700 dark:bg-ink-950/80 sm:px-8">
          <button className="btn-ghost lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <span className="hidden text-sm font-semibold lg:block">Hi, {user?.name?.split(' ')[0]}</span>
          <div className="flex items-center gap-2">
            <button className="btn-ghost" onClick={toggle} aria-label="Toggle theme">{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl animate-fade p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
