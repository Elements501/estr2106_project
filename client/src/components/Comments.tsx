/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * User comments for one location. Comments are stored in MongoDB and visible to all users;
 * the list refreshes every 20 seconds so new comments from others appear without reload.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import type { CommentItem } from '../types';
import { formatDateTime, timeAgo } from '../utils/format';
import { Icon } from './Icon';

const MAX = 1000;

export function Comments({ locationId }: { locationId: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState<CommentItem[] | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setComments((await api.comments(locationId)).comments);
    } catch {
      /* keep the old list */
    }
  }, [locationId]);

  useEffect(() => {
    load();
    const t = window.setInterval(() => document.visibilityState === 'visible' && load(), 20000);
    return () => window.clearInterval(t);
  }, [load]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      const r = await api.addComment(locationId, text.trim());
      setComments((c) => [r.comment, ...(c || [])]);
      setText('');
      toast('Comment posted');
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.deleteComment(id);
      setComments((c) => (c || []).filter((x) => x.id !== id));
      toast('Comment deleted');
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  };

  return (
    <section className="card comments" aria-labelledby="comments-h">
      <div className="card-head">
        <h2 id="comments-h">
          <Icon name="message" /> Comments {comments && <span className="count-badge">{comments.length}</span>}
        </h2>
        <button className="icon-btn" onClick={load} title="Refresh comments" aria-label="Refresh comments">
          <Icon name="refresh" />
        </button>
      </div>
      <form className="comment-form" onSubmit={submit}>
        <div className="avatar" aria-hidden="true">
          {user?.username.slice(0, 1).toUpperCase()}
        </div>
        <div className="comment-input">
          <label htmlFor="comment-text" className="sr-only">
            Write a comment
          </label>
          <textarea
            id="comment-text"
            rows={3}
            maxLength={MAX}
            placeholder="Share a tip about this venue…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit(e as unknown as FormEvent);
            }}
          />
          <div className="comment-actions">
            <span className="muted small">
              {text.length}/{MAX} · Ctrl+Enter to post
            </span>
            <button className="btn btn-primary btn-sm" disabled={busy || !text.trim()}>
              <Icon name="message" size={15} />
              {busy ? 'Posting…' : 'Post comment'}
            </button>
          </div>
        </div>
      </form>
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
                  <time dateTime={c.createdAt} title={formatDateTime(c.createdAt)}>
                    {timeAgo(c.createdAt)}
                  </time>
                  {c.canDelete && (
                    <button className="link-btn danger" onClick={() => remove(c.id)}>
                      Delete
                    </button>
                  )}
                </div>
                <p>{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
