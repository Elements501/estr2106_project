/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Non-user actions: log in as a user or as an admin (username + password).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FloorBackground } from '../components/FloorBackground';
import { Brand, ThemeToggle } from '../components/Layout';
import { Icon } from '../components/Icon';
import { useQueryParam, useRouter } from '../router';
import { useAuth } from '../state/auth';
import { useTheme } from '../state/theme';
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
      // only same-site paths ("/\x" is read by browsers as "//x", another site)
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') && !next.startsWith('/login') ? next : null;
      navigate(safeNext || (u.role === 'admin' ? '/admin' : '/locations'), { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <LoginScene />
      <div className="login-top">
        <ThemeToggle />
      </div>

      <form className="login-panel" onSubmit={submit} noValidate>
        <Brand href="/login" />
        <h1 className="login-title">Log in</h1>
        <p className="login-lede">LCSD sports centres and their programmes: venue table, map, likes, comments and bookings.</p>

        <div className="role-tabs" role="tablist" aria-label="Login type">
          <button type="button" role="tab" aria-selected={role === 'user'} className={role === 'user' ? 'on' : ''} onClick={() => setRole('user')}>
            <Icon name="user" size={16} /> User
          </button>
          <button type="button" role="tab" aria-selected={role === 'admin'} className={role === 'admin' ? 'on' : ''} onClick={() => setRole('admin')}>
            <Icon name="shield" size={16} /> Admin
          </button>
        </div>

        {expired && !error && (
          <div className="alert alert-info">
            <Icon name="info" size={16} /> Your session has expired. Please log in again.
          </div>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            <Icon name="alert" size={16} /> {error}
          </div>
        )}

        <label className="form-field">
          <span>Username</span>
          <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
        </label>
        <label className="form-field">
          <span>Password</span>
          <div className="input-with-btn">
            <input type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              <Icon name={show ? 'eyeOff' : 'eye'} />
            </button>
          </div>
        </label>

        <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
          {busy ? 'Logging in…' : role === 'admin' ? 'Log in as admin' : 'Log in'}
        </button>

        <details className="demo-hint">
          <summary>
            <Icon name="chevronRight" size={14} />
            Demo accounts
          </summary>
          <p>
            User: <code>user1</code> / <code>user123</code> (also <code>user2</code>)
            <br />
            Admin: <code>admin</code> / <code>admin123</code>
          </p>
        </details>
      </form>

      <p className="login-credit">Data: LCSD via data.gov.hk · Map © OpenStreetMap contributors</p>
    </div>
  );
}

/** The WebGL hall floor behind the form; without WebGL the painted floor and a still ball show. */
function LoginScene() {
  const host = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const { resolved } = useTheme();
  useEffect(() => {
    let handle: { stop: () => void } | null = null;
    let alive = true;
    setFallback(false);
    import('../fx/loginScene')
      .then(({ startLoginScene }) => {
        if (!alive || !host.current) return;
        handle = startLoginScene(host.current);
        if (!handle) setFallback(true);
      })
      .catch(() => alive && setFallback(true));
    return () => {
      alive = false;
      handle?.stop();
    };
  }, [resolved]);
  return (
    <div className={`login-scene ${fallback ? 'fallback' : ''}`} ref={host} aria-hidden="true">
      {fallback && (
        <>
          <FloorBackground scene />
          <span className="still-ball" />
        </>
      )}
    </div>
  );
}
