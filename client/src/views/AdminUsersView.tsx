/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Admin action 2: CRUD user data (username and password). Passwords are hashed on the
 * server and never sent back. New users are added above the table; renaming a user or
 * resetting a password happens in the user's row.
 */
import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { ConfirmDialog, EmptyState, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { useAuth } from '../state/auth';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { AdminUser } from '../types';
import { formatDay, plural } from '../utils/format';

const USERNAME_RE = /^[A-Za-z0-9_.-]{3,30}$/;
const USERNAME_HELP = 'Username: 3-30 characters, letters, digits, ".", "_" or "-".';

function AddUser({ onAdded }: { onAdded: (u: AdminUser) => void }) {
  const toast = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!USERNAME_RE.test(username.trim())) return setError(USERNAME_HELP);
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try {
      const r = await api.admin.createUser(username.trim(), password);
      toast(`User "${r.user.username}" created`);
      setUsername('');
      setPassword('');
      onAdded(r.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel add-user" onSubmit={submit} noValidate aria-label="Add user">
      <div className="add-user-row">
        <label className="form-field">
          <span>Username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" maxLength={30} />
        </label>
        <label className="form-field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" maxLength={100} />
        </label>
        <button className="btn btn-primary" disabled={busy}>
          <Icon name="plus" /> {busy ? 'Adding…' : 'Add user'}
        </button>
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      <p className="muted small">Passwords are stored as salted scrypt hashes. Admins can reset a password but never see it.</p>
    </form>
  );
}

/** Rename and / or reset the password, inside the user's row. */
function EditRow({ user, mode, onSaved, onCancel }: { user: AdminUser; mode: 'rename' | 'password'; onSaved: (u: AdminUser) => void; onCancel: () => void }) {
  const toast = useToast();
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!USERNAME_RE.test(username.trim())) return setError(USERNAME_HELP);
    if (mode === 'password' && password.length < 6) return setError('New password must be at least 6 characters.');
    setBusy(true);
    try {
      const r = await api.admin.updateUser(user.id, username.trim(), mode === 'password' ? password : '');
      toast(mode === 'password' ? `Password reset for "${r.user.username}"` : `Renamed to "${r.user.username}"`);
      onSaved(r.user);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form className="row-edit" onSubmit={submit} noValidate onKeyDown={(e) => e.key === 'Escape' && onCancel()}>
      {mode === 'rename' ? (
        <label className="form-field">
          <span>Username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" maxLength={30} autoFocus />
        </label>
      ) : (
        <label className="form-field">
          <span>New password for {user.username}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" maxLength={100} autoFocus />
        </label>
      )}
      <div className="row-edit-actions">
        <button className="btn btn-primary btn-sm" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}

export default function AdminUsersView() {
  const { user: me, refresh: refreshMe } = useAuth();
  const { reloadMeta } = useData();
  const toast = useToast();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<{ id: string; mode: 'rename' | 'password' } | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.admin
      .users()
      .then((r) => setUsers(r.users))
      .catch((e) => setError((e as Error).message));
  }, []);

  const upsert = (u: AdminUser) => {
    setUsers((list) => {
      const l = list || [];
      return l.some((x) => x.id === u.id) ? l.map((x) => (x.id === u.id ? u : x)) : [...l, u];
    });
    setEditing(null);
    reloadMeta();
    // renamed my own account: the name in the top-right corner must follow
    if (u.id === me?.id) refreshMe();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.admin.deleteUser(deleting.id);
      setUsers((l) => (l || []).filter((x) => x.id !== deleting.id));
      toast(`User "${deleting.username}" deleted`);
      setDeleting(null);
      reloadMeta();
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Users" icon="users" meta={users ? [{ icon: 'user', text: plural(users.length, 'account') }] : undefined}>
        Create, view, edit and delete user accounts (username and password).
      </PageHeader>
      {error ? (
        <EmptyState title="Could not load users">{error}</EmptyState>
      ) : users === null ? (
        <Spinner />
      ) : (
        <div className="stack-lg">
          <AddUser onAdded={upsert} />
          <div className="table-wrap">
            <table className="table admin-table admin-users-table">
              <thead>
                <tr>
                  <th><span className="ico-label"><Icon name="user" size={14} />Username</span></th>
                  <th><span className="ico-label"><Icon name="shield" size={14} />Role</span></th>
                  <th className="hide-sm"><span className="ico-label"><Icon name="calendar" size={14} />Joined</span></th>
                  <th className="num hide-sm"><span className="ico-label"><Icon name="message" size={14} />Comments</span></th>
                  <th className="num hide-sm"><span className="ico-label"><Icon name="ticket" size={14} />Bookings</span></th>
                  <th className="num hide-md"><span className="ico-label"><Icon name="star" size={14} />Favourites</span></th>
                  <th className="num">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <Fragment key={u.id}>
                    <tr className={editing?.id === u.id ? 'selected' : ''}>
                      <td className="cell-main" data-label="Username">
                        <span className="user-cell">
                          <span className="avatar avatar-sm" aria-hidden="true">
                            {u.username.slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{u.username}</strong>
                          {u.id === me?.id && <span className="muted small">(you)</span>}
                        </span>
                      </td>
                      <td data-label="Role">
                        <span className={`tag ${u.role === 'admin' ? 'tag-accent' : ''}`}>{u.role}</span>
                      </td>
                      <td className="hide-sm nowrap" data-label="Joined">{formatDay(u.createdAt)}</td>
                      <td className="num hide-sm" data-label="Comments">{u.commentCount}</td>
                      <td className="num hide-sm" data-label="Bookings">{u.bookingCount}</td>
                      <td className="num hide-md" data-label="Favourites">{u.favouriteCount}</td>
                      <td className="num row-actions text-actions">
                        <button className="link-btn" onClick={() => setEditing({ id: u.id, mode: 'rename' })}>
                          <Icon name="edit" size={14} />
                          Rename
                        </button>
                        <button className="link-btn" onClick={() => setEditing({ id: u.id, mode: 'password' })}>
                          <Icon name="eye" size={14} />
                          Reset password
                        </button>
                        <button
                          className="link-btn danger"
                          onClick={() => setDeleting(u)}
                          disabled={u.id === me?.id}
                          title={u.id === me?.id ? 'You cannot delete yourself' : undefined}
                        >
                          <Icon name="trash" size={14} />
                          Delete
                        </button>
                      </td>
                    </tr>
                    {editing?.id === u.id && (
                      <tr className="row-edit-tr">
                        <td colSpan={7}>
                          <EditRow key={editing.mode} user={u} mode={editing.mode} onSaved={upsert} onCancel={() => setEditing(null)} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete user?"
          message={
            <>
              <strong>{deleting.username}</strong> will be deleted, together with their {plural(deleting.commentCount, 'comment')},{' '}
              {plural(deleting.bookingCount, 'booking')}, likes and feedback.
            </>
          }
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
