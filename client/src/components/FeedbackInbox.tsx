/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Admin: the feedback inbox. Filter by status, pick a message, reply to the user (the reply
 * shows on their My bookings page), and mark it read or resolved.
 */
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useToast } from '../state/toast';
import type { FeedbackItem, FeedbackStatus } from '../types';
import { formatDateTime, timeAgo } from '../utils/format';
import { Spinner } from './Common';
import { Icon } from './Icon';

type Filter = 'all' | FeedbackStatus;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'read', label: 'Read' },
  { key: 'resolved', label: 'Resolved' },
];
const STATUS_LABEL: Record<FeedbackStatus, string> = { new: 'New', read: 'Read', resolved: 'Resolved' };

/** Let the menu badge (new-feedback count) refresh. */
const changed = () => window.dispatchEvent(new Event('feedback:changed'));

export function FeedbackInbox({ limit }: { limit?: number }) {
  const toast = useToast();
  const [items, setItems] = useState<FeedbackItem[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selId, setSelId] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.admin
      .feedback()
      .then((r) => setItems(r.feedback))
      .catch((e) => setError((e as Error).message));
  }, []);

  const shown = useMemo(() => {
    const list = (items || []).filter((f) => filter === 'all' || f.status === filter);
    return limit ? list.slice(0, limit) : list;
  }, [items, filter, limit]);
  const sel = (items || []).find((f) => f.id === selId) || null;

  // the reply box starts with the current reply of the picked message
  useEffect(() => setReply(sel?.reply || ''), [selId]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = (k: Filter) => (items || []).filter((f) => k === 'all' || f.status === k).length;

  const update = async (patch: { status?: FeedbackStatus; reply?: string }, message: string) => {
    if (!sel) return;
    setBusy(true);
    try {
      const r = await api.admin.updateFeedback(sel.id, patch);
      setItems((list) => (list || []).map((f) => (f.id === r.feedback.id ? r.feedback : f)));
      toast(message);
      changed();
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (error) return <div className="alert alert-error">{error}</div>;
  if (items === null) return <Spinner label="Loading feedback…" />;

  return (
    <div className="inbox">
      <div className="inbox-filters" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button key={f.key} type="button" className={`chip ${filter === f.key ? 'chip-on' : ''}`} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.label} <span className="chip-count">{count(f.key)}</span>
          </button>
        ))}
      </div>
      <div className="inbox-split">
        <div className="table-wrap">
          <table className="table inbox-table">
            <thead>
              <tr>
                <th>From</th>
                <th>About</th>
                <th className="hide-sm">Message</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((f) => (
                <tr
                  key={f.id}
                  className={`inbox-row ${f.id === selId ? 'selected' : ''} ${f.status === 'new' ? 'is-new' : ''}`}
                  aria-selected={f.id === selId}
                  onClick={() => setSelId(f.id)}
                >
                  <td>
                    <button type="button" className="link-btn inbox-open" onClick={() => setSelId(f.id)}>
                      {f.username}
                    </button>
                    <div className="cell-sub">{timeAgo(f.createdAt)}</div>
                  </td>
                  <td>
                    {f.topic}
                    {f.venueName && <div className="cell-sub">{f.venueName}</div>}
                  </td>
                  <td className="hide-sm inbox-msg">{f.message}</td>
                  <td>
                    <span className={`tag status-${f.status}`}>{STATUS_LABEL[f.status]}</span>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={4} className="muted center">
                    {items.length ? 'No feedback with this status.' : 'No feedback yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="panel inbox-detail" aria-live="polite">
          {!sel ? (
            <p className="muted">Pick a message to read it and reply.</p>
          ) : (
            <>
              <p className="muted small">
                From <strong>{sel.username}</strong> · {formatDateTime(sel.createdAt)}
                {sel.venueName && (
                  <>
                    {' '}
                    · {sel.locationId ? <a href={`/locations/${sel.locationId}`}>{sel.venueName}</a> : `${sel.venueName} (deleted)`}
                  </>
                )}
              </p>
              <h3 className="inbox-topic">
                {sel.topic} <span className={`tag status-${sel.status}`}>{STATUS_LABEL[sel.status]}</span>
              </h3>
              <p className="inbox-body">{sel.message}</p>
              {sel.reply && sel.repliedAt && <p className="muted small">Replied {formatDateTime(sel.repliedAt)}</p>}
              <label className="form-field">
                <span>Reply to {sel.username}</span>
                <textarea rows={4} maxLength={2000} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="The user sees this on their My bookings page." />
              </label>
              <div className="admin-form-actions">
                <button type="button" className="btn btn-primary" disabled={busy || !reply.trim()} onClick={() => update({ reply: reply.trim(), status: 'resolved' }, 'Reply sent, marked resolved')}>
                  <Icon name="check" size={16} /> Send reply and resolve
                </button>
                {sel.status === 'new' && (
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => update({ status: 'read' }, 'Marked as read')}>
                    Mark as read
                  </button>
                )}
                {sel.status !== 'resolved' && sel.status !== 'new' && (
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => update({ status: 'resolved' }, 'Marked resolved')}>
                    Resolve without reply
                  </button>
                )}
                {sel.status === 'resolved' && (
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => update({ status: 'read' }, 'Reopened')}>
                    Reopen
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
