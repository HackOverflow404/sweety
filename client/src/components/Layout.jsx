import { NavLink, Outlet } from 'react-router';

import { useAuth } from '../context/AuthContext.jsx';

const NAV_LINKS = {
  patient: [
    { to: '/readings', label: 'Readings' },
    { to: '/reports', label: 'Reports' },
    { to: '/sharing', label: 'Sharing' },
  ],
  doctor: [{ to: '/patients', label: 'Patients' }],
};

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <span className="brand">
            <img src="/favicon.svg" alt="" width="22" height="22" />
            Sweety
          </span>
          <nav className="app-nav" aria-label="Main">
            {NAV_LINKS[user.role].map((link) => (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="app-header__user">
            <span className="muted">{user.name}</span>
            <button type="button" className="button button--ghost" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
