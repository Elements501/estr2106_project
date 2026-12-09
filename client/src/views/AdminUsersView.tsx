/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Admin action 2: CRUD user data (username and password). Passwords are hashed on the
 * server and never sent back; leaving the password blank on edit keeps the old one.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { ConfirmDialog, EmptyState, Modal, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { useAuth } from '../state/auth';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { AdminUser } from '../types';
import { formatDateTime } from '../utils/format';

function UserForm({ initial, onSaved, onClose }: { initial: AdminUser | null; onSaved: (u: AdminUser) => void; onClose: () => void }) {
  const toast = useToast();
  const [username, setUsername] = useState(initial?.username || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[A-Za-z0-9_.-]{3,30}$/.test(username.trim())) {
      setError('Username: 3-30 characters, letters, digits, ".", "_" or "-".');
      return;
    }
    if (!initial && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (initial && password && password.length < 6) {
      setError('New password must be at least 6 characters (or leave it blank).');
      return;
    }
    setBusy(true);
    try {
      const r = initial ? await api.admin.updateUser(initial.id, username.trim(), password) : await api.admin.createUser(username.trim(), password);
      toast(initial ? 'User updated' : 'User created');
      onSaved(r.user);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? `Edit user "${initial.username}"` : 'New user'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" form="user-form" disabled={busy}>
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create user'}
          </button>
        </>
      }
    >
      <form id="user-form" className="form-stack" onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        <label className="form-field">
          <span>Username *</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" maxLength={30} />
        </label>
        <label className="form-field">
          <span>{initial ? 'New password (leave blank to keep)' : 'Password *'}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" maxLength={100} />
        </label>
        <p className="muted small">Passwords are stored as salted scrypt hashes and are never shown.</p>
      </form>
    </Modal>
  );
}

export default function AdminUsersView() {
  const { user: me } = useAuth();
  const { reloadMeta } = useData();
  const toast = useToast();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<AdminUser | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.admin
      .users()
      .then((r) => setUsers(r.users))
      .catch((e) => setError((e as Error).message));
  }, []);

  const saved = (u: AdminUser) => {
    setUsers((list) => {
      const l = list || [];
      return l.some((x) => x.id === u.id) ? l.map((x) => (x.id === u.id ? u : x)) : [...l, u];
    });
    setEditing(null);
    reloadMeta();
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
      <PageHeader
       
        icon="users"
        title="Manage users"
        actions={
          <button className="btn btn-primary" onClick={() => setEditing('new')}>
            <Icon name="plus" /> New user
          </button>
        }
      >
        Create, view, edit and delete user accounts (username and password).
      </PageHeader>
      {error ? (
        <EmptyState title="Could not load users">{error}</EmptyState>
      ) : users === null ? (
        <Spinner />
      ) : (
        <div className="table-wrap">
          <table className="table admin-table">
            <thead>
              <tr>
                <th><span className="ico-label"><Icon name="user" size={14} />Username</span></th>
                <th><span className="ico-label"><Icon name="shield" size={14} />Role</span></th>
                <th className="hide-sm"><span className="ico-label"><Icon name="clock" size={14} />Created</span></th>
                <th className="num hide-sm"><span className="ico-label"><Icon name="star" size={14} />Favourites</span></th>
                <th className="num">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <span className="user-cell">
                      <span className="avatar avatar-sm" aria-hidden="true">
                        {u.username.slice(0, 1).toUpperCase()}
                      </span>
                      <strong>{u.username}</strong>
                      {u.id === me?.id && <span className="muted small">(you)</span>}
                    </span>
                  </td>
                  <td>
                    <span className={`tag ${u.role === 'admin' ? 'tag-accent' : ''}`}>{u.role}</span>
                  </td>
                  <td className="hide-sm">{formatDateTime(u.createdAt)}</td>
                  <td className="num hide-sm">{u.favouriteCount}</td>
                  <td className="num row-actions">
                    <button className="icon-btn" onClick={() => setEditing(u)} aria-label={`Edit ${u.username}`} title="Edit">
                      <Icon name="edit" />
                    </button>
                    <button
                      className="icon-btn danger"
                      onClick={() => setDeleting(u)}
                      disabled={u.id === me?.id}
                      aria-label={`Delete ${u.username}`}
                      title={u.id === me?.id ? 'You cannot delete yourself' : 'Delete'}
                    >
                      <Icon name="trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <UserForm initial={editing === 'new' ? null : editing} onSaved={saved} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete user?"
          message={
            <>
              <strong>{deleting.username}</strong> will be deleted, together with their comments, likes and bookings.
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
