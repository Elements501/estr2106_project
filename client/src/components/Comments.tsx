/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * User comments for one location, each with a 1-5 star rating (extra feature: ratings).
 * Comments are stored in MongoDB and visible to all users; the list refreshes every
 * 20 seconds so new comments from others appear without reload. Users can edit or
 * delete their own comments; admins can delete any.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import type { CommentItem, VenueRating } from '../types';
import { formatDateTime, timeAgo } from '../utils/format';
import { Icon } from './Icon';
import { Stars, StarInput } from './Stars';

const MAX = 1000;

/** Rating + text form, used to post a new comment and to edit one. */
function CommentForm({
  initial,
  busy,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial?: { text: string; rating: number | null };
  busy: boolean;
  onSubmit: (text: string, rating: number) => Promise<boolean>;
  onCancel?: () => void;
  submitLabel: string;
}) {
  const [text, setText] = useState(initial?.text || '');
  const [rating, setRating] = useState(initial?.rating || 0);
  const [error, setError] = useState('');

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!rating) return setError('Choose a rating from 1 to 5 stars.');
    if (!text.trim()) return setError('Write a comment.');
    setError('');
    if (await onSubmit(text.trim(), rating)) {
      if (!initial) {
        setText('');
        setRating(0);
      }
    }
  };

  return (
    <form className="comment-input" onSubmit={submit} noValidate>
      <StarInput value={rating} onChange={setRating} disabled={busy} />
      <textarea
        aria-label={initial ? 'Edit your comment' : 'Write a comment'}
        rows={3}
        maxLength={MAX}
        placeholder="Share a tip about this venue…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit();
        }}
      />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="comment-actions">
        <span className="muted small">
          {text.length}/{MAX} · Ctrl+Enter to post
        </span>
        <span className="comment-buttons">
          {onCancel && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={busy}>
              Cancel
            </button>
          )}
          <button className="btn btn-primary btn-sm" disabled={busy}>
            <Icon name={initial ? 'check' : 'message'} size={15} />
            {busy ? 'Saving…' : submitLabel}
          </button>
        </span>
      </div>
    </form>
  );
}

/** Average, count and how many ratings each star level got. */
function RatingSummary({ comments }: { comments: CommentItem[] }) {
  const rated = comments.filter((c) => c.rating);
  if (!rated.length) return <p className="muted rating-none">No ratings yet. Be the first to rate this venue.</p>;
  const avg = rated.reduce((n, c) => n + (c.rating || 0), 0) / rated.length;
  const counts = [5, 4, 3, 2, 1].map((s) => ({ s, n: rated.filter((c) => c.rating === s).length }));
  const most = Math.max(1, ...counts.map((c) => c.n));
  return (
    <div className="rating-summary">
      <div className="rating-big">
        <strong>{avg.toFixed(1)}</strong>
        <Stars value={avg} size={18} label={`${avg.toFixed(1)} out of 5`} />
        <span className="muted small">
          {rated.length} rating{rated.length === 1 ? '' : 's'}
        </span>
      </div>
      <ul className="rating-bars" aria-label="Ratings by number of stars">
        {counts.map(({ s, n }) => (
          <li key={s}>
            <span className="rating-bar-label">{s}★</span>
            <span className="rating-bar" aria-hidden="true">
              <span style={{ width: `${(n / most) * 100}%` }} />
            </span>
            <span className="rating-bar-n">
              {n}
              <span className="sr-only"> with {s} stars</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Comments({ locationId, onRating }: { locationId: string; onRating?: (r: VenueRating) => void }) {
  const { user } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState<CommentItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setComments((await api.comments(locationId)).comments);
    } catch {
      /* keep the old list */
    }
  }, [locationId]);

  useEffect(() => {
    setComments(null);
    setEditing(null);
    load();
    const t = window.setInterval(() => document.visibilityState === 'visible' && load(), 20000);
    return () => window.clearInterval(t);
  }, [load]);

  const post = async (text: string, rating: number) => {
    setBusy(true);
    try {
      const r = await api.addComment(locationId, text, rating);
      setComments((c) => [r.comment, ...(c || []).filter((x) => x.id !== r.comment.id)]);
      onRating?.(r.venue);
      toast('Comment posted');
      return true;
    } catch (err) {
      toast((err as Error).message, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (id: string, text: string, rating: number) => {
    setBusy(true);
    try {
      const r = await api.editComment(id, text, rating);
      setComments((c) => (c || []).map((x) => (x.id === id ? r.comment : x)));
      onRating?.(r.venue);
      setEditing(null);
      toast('Comment updated');
      return true;
    } catch (err) {
      toast((err as Error).message, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      const r = await api.deleteComment(id);
      setComments((c) => (c || []).filter((x) => x.id !== id));
      onRating?.(r.venue);
      toast('Comment deleted');
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  };

  return (
    <section className="card comments" aria-labelledby="comments-h">
      <div className="card-head">
        <h2 id="comments-h">
          <Icon name="message" /> Comments and ratings {comments && <span className="count-badge">{comments.length}</span>}
        </h2>
        <button className="icon-btn" onClick={load} title="Refresh comments" aria-label="Refresh comments">
          <Icon name="refresh" />
        </button>
      </div>
      {comments && <RatingSummary comments={comments} />}
      <div className="comment-form">
        <div className="avatar" aria-hidden="true">
          {user?.username.slice(0, 1).toUpperCase()}
        </div>
        <CommentForm busy={busy && !editing} onSubmit={post} submitLabel="Post comment" />
      </div>
      {comments === null ? (
        <p className="muted">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="muted comment-empty">No comments yet. Be the first to write one.</p>
      ) : (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <div className="avatar" aria-hidden="true">
                {c.username.slice(0, 1).toUpperCase()}
              </div>
              <div className="comment-body">
                <div className="comment-head">
                  <strong>{c.username}</strong>
                  {c.rating && <Stars value={c.rating} size={14} />}
                  <time dateTime={c.createdAt} title={formatDateTime(c.createdAt)}>
                    {timeAgo(c.createdAt)}
                    {c.editedAt && <span title={`Edited ${formatDateTime(c.editedAt)}`}> · edited</span>}
                  </time>
                  {editing !== c.id && (c.canEdit || c.canDelete) && (
                    <span className="comment-tools">
                      {c.canEdit && (
                        <button className="link-btn" onClick={() => setEditing(c.id)}>
                          Edit
                        </button>
                      )}
                      {c.canDelete && (
                        <button className="link-btn danger" onClick={() => remove(c.id)}>
                          Delete
                        </button>
                      )}
                    </span>
                  )}
                </div>
                {editing === c.id ? (
                  <CommentForm initial={{ text: c.text, rating: c.rating }} busy={busy} onSubmit={(t, r) => save(c.id, t, r)} onCancel={() => setEditing(null)} submitLabel="Save" />
                ) : (
                  <p>{c.text}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
