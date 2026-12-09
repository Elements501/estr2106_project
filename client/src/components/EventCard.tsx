/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Events shown as a fixtures list, with the extra features:
 *  - like button (Facebook-style, count visible to everyone), drawn as a ball
 *  - booking button (book / cancel, capacity = the programme's quota)
 * FixtureList groups rows under date headers; each row expands to the full details.
 */
import { useId, useState, type ReactNode } from 'react';
import { api } from '../api';
import { useToast } from '../state/toast';
import type { EventItem } from '../types';
import { eventAge, eventDates, eventFee, eventTimes } from '../utils/format';
import { Icon, type IconName } from './Icon';
import { ActivityChip } from './Pictogram';

export function LikeButton({ event, onChange }: { event: EventItem; onChange: (e: EventItem) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [pop, setPop] = useState(false);
  const toggle = async () => {
    setBusy(true);
    // optimistic update, rolled back on error
    const optimistic = { ...event, liked: !event.liked, likeCount: event.likeCount + (event.liked ? -1 : 1) };
    onChange(optimistic);
    if (!event.liked) {
      setPop(true);
      window.setTimeout(() => setPop(false), 300);
    }
    try {
      const r = await api.toggleLike(event.id);
      onChange({ ...event, liked: r.liked, likeCount: r.likeCount });
    } catch (e) {
      onChange(event);
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      className={`like-btn ${event.liked ? 'on' : ''} ${pop ? 'pop' : ''}`}
      onClick={toggle}
      disabled={busy}
      aria-pressed={event.liked}
      aria-label={`${event.liked ? 'Unlike' : 'Like'} (${event.likeCount} likes)`}
      title={event.liked ? 'Liked' : 'Like'}
    >
      <span className="like-ball" aria-hidden="true">
        <Icon name="ball" size={16} />
      </span>
      <span className="like-count">{event.likeCount}</span>
    </button>
  );
}

export function isFull(e: EventItem) {
  return e.capacity !== null && e.bookingCount >= e.capacity && !e.booked;
}

export function BookButton({ event, onChange, block = false, primary = false }: { event: EventItem; onChange: (e: EventItem) => void; block?: boolean; primary?: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const full = isFull(event);
  const toggle = async () => {
    setBusy(true);
    try {
      if (event.booked) {
        const r = await api.cancelBooking(event.id);
        onChange({ ...event, booked: false, bookingCount: r.bookingCount });
        toast('Booking cancelled');
      } else {
        const r = await api.book(event.id);
        onChange({ ...event, booked: true, bookingCount: r.bookingCount });
        toast('Booked. It is listed under My bookings.');
      }
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const cls = full ? 'btn-full' : event.booked ? 'btn-booked' : block || primary ? 'btn-primary' : 'btn-book-row';
  return (
    <button
      type="button"
      className={`btn btn-sm book-btn ${cls} ${block ? 'btn-block' : ''}`}
      onClick={toggle}
      disabled={busy || full}
      aria-label={full ? 'Fully booked' : event.booked ? `Booked. Cancel booking for ${event.title}` : `Book a place: ${event.title}`}
    >
      {event.booked ? <Icon name="check" size={15} /> : !full && <Icon name="ticket" size={15} />}
      <span className="book-label">{full ? 'Full' : event.booked ? 'Booked' : 'Book'}</span>
      {event.booked && <span className="book-cancel">Cancel</span>}
    </button>
  );
}

export function capacityText(e: EventItem) {
  if (e.capacity === null) return `${e.bookingCount} booked`;
  return `${e.bookingCount} / ${e.capacity} booked`;
}

/** Places column: booked / capacity, flagged "few left" under 20% remaining. */
function Places({ e }: { e: EventItem }) {
  if (e.capacity === null) return <span className="places">{e.bookingCount} booked</span>;
  const left = e.capacity - e.bookingCount;
  const few = left > 0 && left <= Math.max(1, Math.ceil(e.capacity * 0.2));
  return (
    <span className={`places ${few ? 'few' : ''} ${left <= 0 ? 'none' : ''}`}>
      <span className="places-num">
        {e.bookingCount}/{e.capacity}
      </span>
      <span className="places-word">{left <= 0 ? 'full' : few ? 'few left' : 'booked'}</span>
    </span>
  );
}

const dateHead = (ymd: string) => {
  const d = new Date(`${ymd}T00:00:00`);
  if (!ymd || Number.isNaN(d.getTime())) return 'Date to be confirmed';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

const FACT_ICONS: Record<string, IconName> = {
  Venue: 'building',
  Dates: 'calendar',
  Time: 'clock',
  Who: 'users',
  Fee: 'tag',
  Enrolment: 'ticket',
  Code: 'info',
};

/** The full facts of one event (used in the expanded row and the lucky draw). */
export function EventDetail({ event, showVenue = true }: { event: EventItem; showVenue?: boolean }) {
  const rows: [string, ReactNode][] = [
    ['Dates', `${eventDates(event)}${event.days ? ` · ${event.days}` : ''}`],
    ['Time', eventTimes(event) || '—'],
    ['Who', [eventAge(event), event.targetGroup].filter(Boolean).join(' · ') || '—'],
    ['Fee', eventFee(event) || '—'],
    ['Enrolment', event.enrolMethod || '—'],
    ['Code', <span className="mono">{event.activityNo}</span>],
  ];
  if (showVenue) rows.unshift(['Venue', <a href={`/locations/${event.venueId}`}>{event.venueName}</a>]);
  return (
    <div className="event-detail">
      <dl className="facts">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="ico-label">
              <Icon name={FACT_ICONS[k] || 'info'} size={14} />
              {k}
            </dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {event.description && (
        <p className="event-desc">
          {event.description}
          {event.descriptionGenerated && (
            <span className="auto-note" title="EN_NOTES was empty: summary built from the activity's type, target group, age, fee and schedule">
              {' '}
              (summary)
            </span>
          )}
        </p>
      )}
      <p className="event-presenter">
        Presented by <strong>{event.presenter}</strong>
        {event.url && (
          <>
            {' · '}
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              LCSD SmartPLAY page <Icon name="external" size={13} />
            </a>
          </>
        )}
      </p>
    </div>
  );
}

export function FixtureRow({ event, onChange, showVenue = true, showDate = false }: { event: EventItem; onChange: (e: EventItem) => void; showVenue?: boolean; showDate?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const multi = event.endDate && event.endDate !== event.startDate;
  return (
    <li className={`fixture ${open ? 'open' : ''} ${event.booked ? 'is-booked' : ''}`}>
      <div className="fixture-row">
        <div className="fx-time">
          {showDate && <span className="fx-date">{dateHead(event.startDate)}</span>}
          <span className="fx-clock">{event.startTime || '—'}</span>
          {event.endTime && <span className="fx-end">{event.endTime}</span>}
        </div>
        <div className="fx-main">
          <button type="button" className="fx-title" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
            {event.title}
            <Icon name={open ? 'up' : 'down'} size={14} />
          </button>
          <div className="fx-sub">
            <ActivityChip type={event.activityType} />
            {showVenue && (
              <a className="fx-venue ico-label" href={`/locations/${event.venueId}`}>
                <Icon name="pin" size={14} />
                {event.venueName}
              </a>
            )}
            {multi && <span className="fx-run">until {dateHead(event.endDate).replace(/^\w+ /, '')}</span>}
          </div>
        </div>
        <div className="fx-fee">{eventFee(event) || '—'}</div>
        <Places e={event} />
        <div className="fx-actions">
          <LikeButton event={event} onChange={onChange} />
          <BookButton event={event} onChange={onChange} />
        </div>
      </div>
      {open && (
        <div className="fixture-detail" id={id}>
          <EventDetail event={event} showVenue={false} />
        </div>
      )}
    </li>
  );
}

/** Fixtures grouped by start date (when sorted by date), or a flat list with dates. */
export function FixtureList({ events, onChange, showVenue = true, grouped = true }: { events: EventItem[]; onChange: (e: EventItem) => void; showVenue?: boolean; grouped?: boolean }) {
  if (!grouped) {
    return (
      <ul className="fixtures">
        {events.map((e) => (
          <FixtureRow key={e.id} event={e} onChange={onChange} showVenue={showVenue} showDate />
        ))}
      </ul>
    );
  }
  const groups: { day: string; items: EventItem[] }[] = [];
  for (const e of events) {
    const last = groups[groups.length - 1];
    if (last && last.day === e.startDate) last.items.push(e);
    else groups.push({ day: e.startDate, items: [e] });
  }
  return (
    <div className="fixtures-groups">
      {groups.map((g) => (
        <section key={g.day} className="fixture-day" aria-label={dateHead(g.day)}>
          <h3 className="day-head">
            <span>{dateHead(g.day)}</span>
            <span className="day-count">{g.items.length}</span>
          </h3>
          <ul className="fixtures">
            {g.items.map((e) => (
              <FixtureRow key={e.id} event={e} onChange={onChange} showVenue={showVenue} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
