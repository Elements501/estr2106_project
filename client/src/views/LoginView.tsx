/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Non-user actions: log in as a user or as an admin (username + password).
 */
import { useState, type FormEvent } from 'react';
import { Brand, ThemeToggle } from '../components/Layout';
import { Icon } from '../components/Icon';
import { useQueryParam, useRouter } from '../router';
import { useAuth } from '../state/auth';
import type { Role } from '../types';

export default function LoginView() {
  const { login, expired } = useAuth();
  const { navigate } = useRouter();
  const next = useQueryParam('next');
  const [role, setRole] = useState<Role>('user');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }
    setBusy(true);
    try {
      const u = await login(username.trim(), password, role);
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login') ? next : null;
      navigate(safeNext || (u.role === 'admin' ? '/admin/events' : '/locations'), { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-hero" aria-hidden="true">
        <div className="hero-court">
          <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
            <rect x="20" y="20" width="360" height="220" rx="6" />
            <line x1="200" y1="20" x2="200" y2="240" />
            <circle cx="200" cy="130" r="38" />
            <rect x="20" y="80" width="60" height="100" />
            <rect x="320" y="80" width="60" height="100" />
            <line x1="20" y1="45" x2="380" y2="45" />
            <line x1="20" y1="215" x2="380" y2="215" />
          </svg>
        </div>
        <div className="hero-copy">
          <Brand />
          <h1>
            Find your next game
            <br />
            <span>across Hong Kong.</span>
          </h1>
          <p>Browse LCSD sports centres, check their recreation and sports programmes, save favourites and book a place.</p>
          <ul className="hero-points">
            <li>
              <Icon name="map" /> 10 venues on an interactive map
            </li>
            <li>
              <Icon name="calendar" /> Activities with dates, fees and age groups
            </li>
            <li>
              <Icon name="heart" /> Like, comment and book
            </li>
          </ul>
        </div>
      </aside>

      <section className="login-panel">
        <div className="login-top">
          <ThemeToggle />
        </div>
        <form className="login-card" onSubmit={submit} noValidate>
          <h2>Log in</h2>
          <p className="muted">Choose how you want to log in.</p>

          <div className="segmented" role="tablist" aria-label="Login type">
            <button type="button" role="tab" aria-selected={role === 'user'} className={role === 'user' ? 'on' : ''} onClick={() => setRole('user')}>
              <Icon name="user" size={16} /> User
            </button>
            <button type="button" role="tab" aria-selected={role === 'admin'} className={role === 'admin' ? 'on' : ''} onClick={() => setRole('admin')}>
              <Icon name="shield" size={16} /> Admin
            </button>
          </div>

          {expired && !error && <div className="alert alert-info">Your session has expired. Please log in again.</div>}
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <label className="form-field">
            <span>Username</span>
            <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
          </label>
          <label className="form-field">
            <span>Password</span>
            <div className="input-with-btn">
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                <Icon name={show ? 'eyeOff' : 'eye'} />
              </button>
            </div>
          </label>

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Logging in…' : role === 'admin' ? 'Log in as admin' : 'Log in'}
          </button>

          <details className="demo-hint">
            <summary>Demo accounts</summary>
            <p>
              User: <code>user1</code> / <code>user123</code> (also <code>user2</code>)
              <br />
              Admin: <code>admin</code> / <code>admin123</code>
            </p>
          </details>
        </form>
      </section>
    </div>
  );
}
