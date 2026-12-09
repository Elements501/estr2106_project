/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Extra features: the user's bookings (upcoming and past, with cancel), notices about
 * bookings the admin cancelled, and the feedback the user sent to the admin with its
 * status and the admin's reply.
 */
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { FeedbackDialog } from '../components/FeedbackDialog';
import { Icon } from '../components/Icon';
import { ActivityChip } from '../components/Pictogram';
import { useQueryParam, useRouter } from '../router';
import { useToast } from '../state/toast';
import type { Booking, FeedbackItem, Notice } from '../types';
import { eventDates, eventFee, formatDateTime, plural } from '../utils/format';

/** today as YYYY-MM-DD in local time */
const todayYmd = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const STATUS_WORD: Record<FeedbackItem['status'], string> = { new: 'Not read yet', read: 'Read', resolved: 'Resolved' };

function BookingRow({ b, onCancel, past = false }: { b: Booking; onCancel: (b: Booking) => void; past?: boolean }) {
  return (
    <li className={`fixture ${past ? 'is-past' : 'is-booked'}`}>
      <div className="fixture-row">
        <div className="fx-time">
          <span className="fx-date">{eventDates(b.event)}</span>
          <span className="fx-clock">{b.event.startTime || '—'}</span>
          {b.event.endTime && <span className="fx-end">{b.event.endTime}</span>}
        </div>
        <div className="fx-main">
          <span className="fx-title static">{b.event.title}</span>
          <div className="fx-sub">
            <ActivityChip type={b.event.activityType} />
            <a className="fx-venue" href={`/locations/${b.event.venueId}`}>
              {b.event.venueName}
            </a>
            {b.event.days && <span className="fx-run">{b.event.days}</span>}
          </div>
          <span className="fx-run">
            {plural(b.people, 'person', 'people')}, booked as {b.fullName || '—'} on {formatDateTime(b.bookedAt)}
          </span>
        </div>
        <div className="fx-fee">{eventFee(b.event) || '—'}</div>
        <span className="places">
          <span className="places-num">×{b.people}</span>
          <span className="places-word">{b.people === 1 ? 'place' : 'places'}</span>
        </span>
        <div className="fx-actions">
          <a className="btn btn-ghost btn-sm" href={`/locations/${b.event.venueId}`}>
            View venue
          </a>
          {!past && (
            <button className="btn btn-danger btn-sm" onClick={() => onCancel(b)}>
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export default function BookingsView() {
  const toast = useToast();
  const { navigate } = useRouter();
  const tab = useQueryParam('tab') === 'feedback' ? 'feedback' : 'bookings';
  const [list, setList] = useState<Booking[] | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[] | null>(null);
  const [error, setError] = useState('');
  const [writing, setWriting] = useState(false);

  const loadFeedback = () =>
    api
      .myFeedback()
      .then((r) => setFeedback(r.feedback))
      .catch((e) => setError((e as Error).message));

  useEffect(() => {
    api
      .bookings()
      .then((r) => {
        setList(r.bookings);
        setNotices(r.notices);
      })
      .catch((e) => setError((e as Error).message));
    loadFeedback();
  }, []);

  const { upcoming, past } = useMemo(() => {
    const today = todayYmd();
    const all = list || [];
    const isPast = (b: Booking) => {
      const last = b.event.endDate || b.event.startDate;
      return !!last && last < today;
    };
    const byDate = (a: Booking, b: Booking) => `${a.event.startDate}${a.event.startTime}`.localeCompare(`${b.event.startDate}${b.event.startTime}`);
    return { upcoming: all.filter((b) => !isPast(b)).sort(byDate), past: all.filter(isPast).sort(byDate).reverse() };
  }, [list]);

  const cancel = async (b: Booking) => {
    if (!window.confirm(`Cancel your booking for "${b.event.title}"?`)) return;
    try {
      await api.cancelBooking(b.event.id);
      setList((l) => (l || []).filter((x) => x.id !== b.id));
      toast('Booking cancelled');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  const dismiss = async (n: Notice) => {
    try {
      await api.dismissNotice(n.id);
      setNotices((all) => all.filter((x) => x.id !== n.id));
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  const setTab = (t: 'bookings' | 'feedback') => navigate(t === 'feedback' ? '/bookings?tab=feedback' : '/bookings', { replace: true });

  return (
    <div className="page">
      <PageHeader
        title="My bookings"
        icon="ticket"
        meta={list ? [{ icon: 'ticket', text: plural(list.length, 'booking') }, { icon: 'message', text: plural(feedback?.length || 0, 'feedback message') }] : undefined}
      >
        Programmes you booked, and the feedback you sent to the admin. Bookings are kept in this app, not sent to LCSD.
      </PageHeader>

      <div className="tabs-bar" role="tablist" aria-label="My bookings sections">
        <button type="button" role="tab" aria-selected={tab === 'bookings'} className={`chip ${tab === 'bookings' ? 'chip-on' : ''}`} onClick={() => setTab('bookings')}>
          Bookings {list && `(${list.length})`}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'feedback'} className={`chip ${tab === 'feedback' ? 'chip-on' : ''}`} onClick={() => setTab('feedback')}>
          Feedback {feedback && `(${feedback.length})`}
        </button>
      </div>

      {error ? (
        <EmptyState icon="alert" title="Could not load your bookings">
          {error}
        </EmptyState>
      ) : tab === 'bookings' ? (
        list === null ? (
          <Spinner />
        ) : (
          <div className="stack-lg">
            {notices.length > 0 && (
              <ul className="notices" aria-label="Notices">
                {notices.map((n) => (
                  <li key={n.id} className="alert alert-error notice">
                    <Icon name="alert" size={16} />
                    <span>
                      {n.text} <span className="muted small">{formatDateTime(n.createdAt)}</span>
                    </span>
                    <button type="button" className="icon-btn" onClick={() => dismiss(n)} aria-label="Dismiss notice" title="Dismiss">
                      <Icon name="x" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {list.length === 0 ? (
              <EmptyState title="No bookings yet">
                <p>Find a programme under Events and press Book.</p>
                <a className="btn btn-primary" href="/events">
                  Browse events
                </a>
              </EmptyState>
            ) : (
              <>
                <section aria-labelledby="upcoming-h">
                  <h2 id="upcoming-h" className="section-title section-gap">
                    Upcoming <span className="section-count">{upcoming.length}</span>
                  </h2>
                  {upcoming.length ? (
                    <ul className="fixtures bookings">
                      {upcoming.map((b) => (
                        <BookingRow key={b.id} b={b} onCancel={cancel} />
                      ))}
                    </ul>
                  ) : (
                    <p className="muted">Nothing coming up.</p>
                  )}
                </section>
                {past.length > 0 && (
                  <section aria-labelledby="past-h">
                    <h2 id="past-h" className="section-title section-gap">
                      Past <span className="section-count">{past.length}</span>
                    </h2>
                    <ul className="fixtures bookings">
                      {past.map((b) => (
                        <BookingRow key={b.id} b={b} onCancel={cancel} past />
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        )
      ) : feedback === null ? (
        <Spinner />
      ) : (
        <div className="stack-lg">
          <div>
            <button className="btn btn-primary" onClick={() => setWriting(true)}>
              <Icon name="message" /> Send feedback
            </button>
          </div>
          {feedback.length === 0 ? (
            <EmptyState icon="message" title="No feedback sent yet">
              <p>Spotted wrong programme details or a problem with the site? Tell the admin.</p>
            </EmptyState>
          ) : (
            <ul className="feedback-list">
              {feedback.map((f) => (
                <li key={f.id} className="card feedback-item">
                  <div className="feedback-head">
                    <strong>{f.topic}</strong>
                    {f.venueName && (
                      <span className="muted">
                        {' '}
                        · {f.locationId ? <a href={`/locations/${f.locationId}`}>{f.venueName}</a> : f.venueName}
                      </span>
                    )}
                    <span className={`tag status-${f.status}`}>{f.status === 'new' ? 'New' : f.status === 'read' ? 'Read' : 'Resolved'}</span>
                  </div>
                  <p className="feedback-msg">{f.message}</p>
                  <p className="muted small">
                    Sent {formatDateTime(f.createdAt)}. {STATUS_WORD[f.status]}.
                  </p>
                  {f.reply && (
                    <div className="feedback-reply">
                      <span className="field-label">Admin reply{f.repliedAt ? ` · ${formatDateTime(f.repliedAt)}` : ''}</span>
                      <p>{f.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {writing && (
        <FeedbackDialog
          onClose={() => {
            setWriting(false);
            loadFeedback();
          }}
        />
      )}
    </div>
  );
}
