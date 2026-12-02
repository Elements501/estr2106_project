/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * App shell: header with navigation, theme switch, and the logged-in username with a
 * logout button in the top-right corner. On narrow screens the navigation collapses
 * into a menu (extra feature: adaptive layout).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useRouter } from '../router';
import { useAuth } from '../state/auth';
import { useTheme } from '../state/theme';
import { Icon, type IconName } from './Icon';
import { LastUpdated } from './Common';

const USER_LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/locations', label: 'Venues', icon: 'list' },
  { to: '/map', label: 'Map', icon: 'map' },
  { to: '/events', label: 'Events', icon: 'calendar' },
  { to: '/favourites', label: 'Favourites', icon: 'star' },
  { to: '/bookings', label: 'My bookings', icon: 'ticket' },
];

const ADMIN_LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/admin/events', label: 'Manage events', icon: 'calendar' },
  { to: '/admin/users', label: 'Manage users', icon: 'users' },
  { to: '/admin/locations', label: 'Manage venues', icon: 'building' },
];

export function ThemeToggle() {
  const { mode, cycle } = useTheme();
  const icon: IconName = mode === 'system' ? 'monitor' : mode === 'dark' ? 'moon' : 'sun';
  const label = `Theme: ${mode === 'system' ? 'match system' : mode}. Click to change.`;
  return (
    <button className="icon-btn theme-btn" onClick={cycle} title={label} aria-label={label}>
      <Icon name={icon} />
      <span className="theme-label">{mode === 'system' ? 'Auto' : mode === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  );
}

export function Brand() {
  return (
    <a href="/locations" className="brand" aria-label="CourtSide HK home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="30" height="30">
          <rect x="2" y="5" width="28" height="22" rx="5" fill="currentColor" />
          <path d="M16 5v22M2 16h6M24 16h6" stroke="var(--brand-line)" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="4.2" fill="none" stroke="var(--brand-line)" strokeWidth="1.8" />
        </svg>
      </span>
      <span className="brand-text">
        CourtSide<span>HK</span>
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

  return (
    <div className="shell">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
            <div className="nav-group">
              {USER_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className="nav-link">
                  <Icon name={l.icon} size={17} />
                  {l.label}
                </NavLink>
              ))}
            </div>
            {isAdmin && (
              <div className="nav-group nav-admin">
                <span className="nav-group-label">
                  <Icon name="shield" size={14} /> Admin
                </span>
                {ADMIN_LINKS.map((l) => (
                  <NavLink key={l.to} to={l.to} className="nav-link">
                    <Icon name={l.icon} size={17} />
                    {l.label}
                  </NavLink>
                ))}
              </div>
            )}
          </nav>
          <div className="topbar-right">
            <ThemeToggle />
            {user && (
              <div className="user-chip" title={`Logged in as ${user.username} (${user.role})`}>
                <span className="avatar avatar-sm" aria-hidden="true">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
                <span className="user-name">{user.username}</span>
                {isAdmin && <span className="role-badge">admin</span>}
              </div>
            )}
            <button className="btn btn-ghost btn-sm logout-btn" onClick={doLogout}>
              <Icon name="logout" size={16} />
              <span>Log out</span>
            </button>
            <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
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
                <NavLink key={l.to} to={l.to} className="nav-link">
                  <Icon name={l.icon} size={16} />
                  {l.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
        <div className="lane-stripe" aria-hidden="true" />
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
