/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * App shell: header with navigation, theme switch, and the logged-in username with a
 * logout button in the top-right corner. On narrow screens the navigation collapses
 * into a menu (extra feature: adaptive layout). The page ground is the painted floor.
 * Admin pages get their own frame: an "Admin" header with a "View site" link, and a side
 * menu (Overview, Events, Venues, Users, Feedback). Admins reach it from "Admin" in the nav.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useRouter } from '../router';
import { useAuth } from '../state/auth';
import { useTheme, type ThemeMode } from '../state/theme';
import { Icon } from './Icon';
import { LastUpdated } from './Common';
import { FloorBackground } from './FloorBackground';
import { FeedbackDialog } from './FeedbackDialog';
import { api } from '../api';

const USER_LINKS = [
  { to: '/locations', label: 'Venues', icon: 'building' as const },
  { to: '/map', label: 'Map', icon: 'map' as const },
  { to: '/events', label: 'Events', icon: 'calendar' as const },
  { to: '/favourites', label: 'Favourites', short: 'Saved', icon: 'star' as const },
  { to: '/bookings', label: 'My bookings', short: 'Bookings', icon: 'ticket' as const },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: 'home' as const, exact: true },
  { to: '/admin/events', label: 'Events', icon: 'calendar' as const },
  { to: '/admin/locations', label: 'Venues', icon: 'building' as const },
  { to: '/admin/users', label: 'Users', icon: 'users' as const },
  { to: '/admin/feedback', label: 'Feedback', icon: 'message' as const, badge: true },
];

/** Number of new feedback messages, for the admin menu badge. Refreshed on navigation, every minute and after inbox changes. */
function useNewFeedbackCount(enabled: boolean, path: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const load = () =>
      api.admin
        .feedbackCount()
        .then((r) => alive && setCount(r.new))
        .catch(() => {});
    load();
    const t = window.setInterval(() => document.visibilityState === 'visible' && load(), 60000);
    window.addEventListener('feedback:changed', load);
    return () => {
      alive = false;
      window.clearInterval(t);
      window.removeEventListener('feedback:changed', load);
    };
  }, [enabled, path]);
  return count;
}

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
        <button key={m.mode} type="button" role="radio" aria-checked={mode === m.mode} className={mode === m.mode ? 'on' : ''} onClick={() => setMode(m.mode)} aria-label={m.label} title={m.label}>
          <Icon name={m.icon} size={13} />
          <span className="theme-label">{m.label}</span>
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
  const [feedback, setFeedback] = useState(false);

  useEffect(() => setOpen(false), [path]); // close the mobile menu after navigating

  const doLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const isAdmin = user?.role === 'admin';
  const onAdmin = isAdmin && (path === '/admin' || path.startsWith('/admin/'));
  const newFeedback = useNewFeedbackCount(isAdmin, path);

  const adminLinks = (className: string) =>
    ADMIN_LINKS.map((l) => (
      <NavLink key={l.to} to={l.to} exact={l.exact} className={className}>
        <Icon name={l.icon} size={16} />
        {l.label}
        {l.badge && newFeedback > 0 && (
          <span className="nav-badge" aria-label={`${newFeedback} new`}>
            {newFeedback}
          </span>
        )}
      </NavLink>
    ));

  return (
    <div className={`shell ${onAdmin ? 'is-admin' : ''}`}>
      <FloorBackground calm={onAdmin} />
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand href={onAdmin ? '/admin' : '/locations'} />
          {onAdmin && <span className="role-tag admin-badge">Admin</span>}
          <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
            {onAdmin ? (
              <>
                <a href="/locations" className="tab view-site">
                  <Icon name="external" size={15} /> View site
                </a>
                <div className="nav-admin-mobile">
                  <span className="nav-group-label">Admin</span>
                  {adminLinks('tab')}
                </div>
              </>
            ) : (
              <>
                {USER_LINKS.map((l) => (
                  <NavLink key={l.to} to={l.to} className="tab">
                    <Icon name={l.icon} size={17} />
                    {l.label}
                  </NavLink>
                ))}
                {isAdmin && (
                  <NavLink to="/admin" className="tab tab-admin">
                    <Icon name="shield" size={15} /> Admin
                  </NavLink>
                )}
                {!isAdmin && (
                  <button type="button" className="tab tab-button only-menu" onClick={() => setFeedback(true)}>
                    Send feedback
                  </button>
                )}
              </>
            )}
            <div className="nav-mobile-foot">
              <ThemeToggle />
            </div>
          </nav>
          <div className="topbar-right">
            {!isAdmin && (
              <button type="button" className="btn btn-ghost btn-sm feedback-btn" onClick={() => setFeedback(true)} title="Send feedback to the admin">
                <Icon name="message" size={16} />
                <span>Feedback</span>
              </button>
            )}
            <ThemeToggle />
            {user && (
              <div className="user-chip" title={`Logged in as ${user.username} (${user.role})`}>
                <span className="avatar" aria-hidden="true">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
                <span className="user-name">{user.username}</span>
                {isAdmin && !onAdmin && <span className="role-tag">Admin</span>}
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
      </header>
      {onAdmin ? (
        <div className="admin-shell">
          <nav className="admin-side" aria-label="Admin">
            {adminLinks('side-link')}
          </nav>
          <main id="main" tabIndex={-1} className="admin-main">
            {children}
          </main>
        </div>
      ) : (
        <main id="main" tabIndex={-1} className="main">
          {children}
        </main>
      )}
      {/* phones held upright: the main sections move to a thumb-reach tab bar */}
      <nav className="tabbar" aria-label="Sections">
        {(onAdmin ? ADMIN_LINKS : USER_LINKS).map((l) => (
          <NavLink key={l.to} to={l.to} exact={'exact' in l ? l.exact : undefined} className="tabbar-link">
            <Icon name={l.icon} size={22} />
            <span>{'short' in l && l.short ? l.short : l.label}</span>
            {'badge' in l && l.badge && newFeedback > 0 && (
              <span className="tabbar-badge" aria-label={`${newFeedback} new`}>
                {newFeedback}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <footer className="footer">
        <LastUpdated />
        <span>
          Data: LCSD Community Recreation and Sports Programmes &amp; Sports Centres (data.gov.hk). Map ©
          OpenStreetMap contributors. Weather: Hong Kong Observatory.
        </span>
      </footer>
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </div>
  );
}
