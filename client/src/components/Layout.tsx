/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * App shell: header with navigation, theme switch, and the logged-in username with a
 * logout button in the top-right corner. On narrow screens the navigation collapses
 * into a menu (extra feature: adaptive layout). The page ground is the painted floor.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useRouter } from '../router';
import { useAuth } from '../state/auth';
import { useTheme, type ThemeMode } from '../state/theme';
import { Icon } from './Icon';
import { LastUpdated } from './Common';
import { FloorBackground } from './FloorBackground';

const USER_LINKS = [
  { to: '/locations', label: 'Venues', icon: 'building' as const },
  { to: '/map', label: 'Map', icon: 'map' as const },
  { to: '/events', label: 'Events', icon: 'calendar' as const },
  { to: '/favourites', label: 'Favourites', icon: 'star' as const },
  { to: '/bookings', label: 'My bookings', icon: 'ticket' as const },
];

const ADMIN_LINKS = [
  { to: '/admin/events', label: 'Manage events', icon: 'calendar' as const },
  { to: '/admin/users', label: 'Manage users', icon: 'users' as const },
  { to: '/admin/locations', label: 'Manage venues', icon: 'building' as const },
];

const MODES: { mode: ThemeMode; label: string; icon: 'monitor' | 'moon' | 'sun' }[] = [
  { mode: 'system', label: 'Auto', icon: 'monitor' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
  { mode: 'light', label: 'Light', icon: 'sun' },
];

/** Theme switch (extra feature): Auto follows the system, Dark / Light override it. */
export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  return (
    <div className="theme-switch" role="radiogroup" aria-label="Colour theme">
      {MODES.map((m) => (
        <button key={m.mode} type="button" role="radio" aria-checked={mode === m.mode} className={mode === m.mode ? 'on' : ''} onClick={() => setMode(m.mode)}>
          <Icon name={m.icon} size={13} />
          {m.label}
        </button>
      ))}
    </div>
  );
}

/** Wordmark: a court outline with the ball sitting just outside the sideline (courtside). */
export function Brand({ href = '/locations' }: { href?: string }) {
  return (
    <a href={href} className="brand" aria-label="CourtSide HK home">
      <svg className="brand-mark" viewBox="0 0 40 26" width="40" height="26" aria-hidden="true">
        <rect x="1" y="3" width="28" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
        <line x1="15" y1="3" x2="15" y2="23" stroke="currentColor" strokeWidth="2" />
        <circle cx="15" cy="13" r="3.6" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle className="brand-ball" cx="35" cy="17" r="4" />
      </svg>
      <span className="brand-text">
        CourtSide <span>HK</span>
      </span>
    </a>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { path, navigate } = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]); // close the mobile menu after navigating

  const doLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const isAdmin = user?.role === 'admin';
  const onAdmin = path.startsWith('/admin');

  return (
    <div className={`shell ${isAdmin ? 'has-admin' : ''}`}>
      <FloorBackground calm={onAdmin} />
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand href={isAdmin && onAdmin ? '/admin/events' : '/locations'} />
          <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
            {USER_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className="tab">
                <Icon name={l.icon} size={17} />
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <div className="nav-admin-mobile">
                <span className="nav-group-label">Admin</span>
                {ADMIN_LINKS.map((l) => (
                  <NavLink key={l.to} to={l.to} className="tab">
                    <Icon name={l.icon} size={17} />
                    {l.label}
                  </NavLink>
                ))}
              </div>
            )}
            <div className="nav-mobile-foot">
              <ThemeToggle />
            </div>
          </nav>
          <div className="topbar-right">
            <ThemeToggle />
            {user && (
              <div className="user-chip" title={`Logged in as ${user.username} (${user.role})`}>
                <span className="avatar" aria-hidden="true">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
                <span className="user-name">{user.username}</span>
                {isAdmin && <span className="role-tag">Admin</span>}
              </div>
            )}
            <button className="btn btn-ghost btn-sm logout-btn" onClick={doLogout}>
              <Icon name="logout" size={16} />
              <span>Log out</span>
            </button>
            <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
              <Icon name={open ? 'x' : 'menu'} />
            </button>
          </div>
        </div>
        {isAdmin && (
          <nav className="adminbar" aria-label="Admin">
            <div className="adminbar-inner">
              <span className="adminbar-label">
                <Icon name="shield" size={14} /> Admin
              </span>
              {ADMIN_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className="tab">
                  <Icon name={l.icon} size={16} />
                  {l.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>
      <main id="main" tabIndex={-1} className="main">
        {children}
      </main>
      <footer className="footer">
        <LastUpdated />
        <span>
          Data: LCSD Community Recreation and Sports Programmes &amp; Sports Centres (data.gov.hk). Map ©
          OpenStreetMap contributors.
        </span>
      </footer>
    </div>
  );
}
