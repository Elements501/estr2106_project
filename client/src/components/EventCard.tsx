/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Events shown as a fixtures list, with the extra features:
 *  - like button (Facebook-style, count visible to everyone), drawn as a ball
 *  - booking button: a form with full name, phone and 1-3 people; the admin sets the
 *    places (the programme's quota) and when booking opens and closes
 * FixtureList groups rows under date headers; each row expands to the full details.
 */
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { api } from '../api';
import { useToast } from '../state/toast';
import type { EventItem } from '../types';
import { eventAge, eventDates, eventFee, eventTimes, hasEnded } from '../utils/format';
import { Modal } from './Common';
import { Icon, type IconName } from './Icon';
import { ActivityChip } from './Pictogram';

export function LikeButton({ event, onChange }: { event: EventItem; onChange: (e: EventItem) => void }) {
  const toast = useToast();
  // a ref, not `disabled`: disabling the focused button would drop keyboard focus to <body>
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [pop, setPop] = useState(false);
  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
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
      busy.current = false;
      setPending(false);
    }
  };
  return (
    <button
      type="button"
      className={`like-btn ${event.liked ? 'on' : ''} ${pop ? 'pop' : ''}`}
      onClick={toggle}
      aria-disabled={pending || undefined}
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
  return e.bookingState === 'full' && !e.booked;
}

const shortWhen = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-HK', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

/** Why the event cannot be booked right now ('' when it can). */
export function bookingBlock(e: EventItem): { label: string; title: string } | null {
  switch (e.bookingState) {
    case 'off':
      return { label: 'No booking', title: 'This programme does not take bookings on CourtSide HK' };
    case 'not-open':
      return { label: `Opens ${shortWhen(e.bookingOpens)}`, title: `Booking opens ${shortWhen(e.bookingOpens)}` };
    case 'closed':
      if (hasEnded(e)) return { label: 'Ended', title: 'This programme has ended' };
      return { label: 'Closed', title: `Booking closed ${shortWhen(e.bookingCloses)}` };
    case 'full':
      return { label: 'Full', title: 'Fully booked' };
    default:
      return null;
  }
}

/** A short line telling users when they can book (for details and previews). */
export function bookingLine(e: EventItem): string {
  if (e.bookingState === 'off') return 'Not taking bookings on CourtSide HK';
  const left = e.capacity === null ? null : Math.max(0, e.capacity - e.bookingCount);
  const places = left === null ? 'no place limit' : `${left} of ${e.capacity} place${e.capacity === 1 ? '' : 's'} left`;
  if (e.bookingState === 'not-open') return `Booking opens ${shortWhen(e.bookingOpens)}${e.bookingCloses ? `, closes ${shortWhen(e.bookingCloses)}` : ''}`;
  if (e.bookingState === 'closed') return hasEnded(e) ? 'Programme has ended' : `Booking closed ${shortWhen(e.bookingCloses)}`;
  if (e.bookingState === 'full') return 'Fully booked';
  return `Open for booking${e.bookingCloses ? ` until ${shortWhen(e.bookingCloses)}` : ''}, ${places}`;
}

const PHONE_RE = /^\+?[0-9][0-9 -]{6,18}[0-9]$/;

/** The booking form: full name, phone and number of people (1-3, never more than the places left). */
export function BookingDialog({ event, onClose, onBooked }: { event: EventItem; onClose: () => void; onBooked: (e: EventItem) => void }) {
  const toast = useToast();
  const left = event.capacity === null ? 3 : Math.max(0, event.capacity - event.bookingCount);
  const maxPeople = Math.max(1, Math.min(3, left));
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [people, setPeople] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (!PHONE_RE.test(phone.trim())) return setError('Enter a phone number (digits, spaces, "-" or a leading "+").');
    setError('');
    setBusy(true);
    try {
      const r = await api.book(event.id, { fullName: fullName.trim(), phone: phone.trim(), people });
      toast(`Booked for ${people} ${people === 1 ? 'person' : 'people'}. It is listed under My bookings.`);
      onBooked(r.event);
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Book a place"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="booking-form" className="btn btn-primary" disabled={busy}>
            <Icon name="ticket" size={16} />
            {busy ? 'Booking…' : 'Confirm booking'}
          </button>
        </>
      }
    >
      <form id="booking-form" className="form-stack" onSubmit={submit} noValidate>
        <div className="booking-what">
          <strong>{event.title}</strong>
          <span className="muted small">
            {[eventDates(event), eventTimes(event), event.venueName].filter(Boolean).join(' · ')}
          </span>
          <span className="muted small">{bookingLine(event)}</span>
        </div>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        <label className="form-field">
          <span>Full name *</span>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" maxLength={100} />
        </label>
        <label className="form-field">
          <span>Phone *</span>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" maxLength={30} placeholder="e.g. 9123 4567" />
        </label>
        <label className="form-field">
          <span>People</span>
          <select value={people} onChange={(e) => setPeople(Number(e.target.value))}>
            {[1, 2, 3].map((n) => (
              <option key={n} value={n} disabled={n > maxPeople}>
                {n} {n === 1 ? 'person' : 'people'}
                {n > maxPeople ? ' (not enough places)' : ''}
              </option>
            ))}
          </select>
        </label>
        <p className="muted small">Your name and phone are only shown to the admin, with the attendee list.</p>
      </form>
    </Modal>
  );
}

export function BookButton({ event, onChange, block = false, primary = false }: { event: EventItem; onChange: (e: EventItem) => void; block?: boolean; primary?: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const blocked = event.booked ? null : bookingBlock(event);

  const click = async () => {
    if (!event.booked) {
      setOpen(true);
      return;
    }
    setBusy(true);
    try {
      const r = await api.cancelBooking(event.id);
      onChange(r.event);
      toast('Booking cancelled');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const cls = blocked ? 'btn-full' : event.booked ? 'btn-booked' : block || primary ? 'btn-primary' : 'btn-book-row';
  const people = event.myBooking?.people || 1;
  return (
    <>
      <button
        type="button"
        className={`btn btn-sm book-btn ${cls} ${blocked && event.bookingState !== 'full' ? 'btn-blocked' : ''} ${block ? 'btn-block' : ''}`}
        onClick={click}
        disabled={busy || !!blocked}
        title={blocked ? blocked.title : event.booked ? `Booked for ${people}. Click to cancel.` : undefined}
        aria-label={blocked ? `${blocked.title}: ${event.title}` : event.booked ? `Booked for ${people}. Cancel booking for ${event.title}` : `Book a place: ${event.title}`}
      >
        {event.booked ? <Icon name="check" size={15} /> : !blocked && <Icon name="ticket" size={15} />}
        <span className="book-label">{blocked ? blocked.label : event.booked ? (people > 1 ? `Booked ×${people}` : 'Booked') : 'Book'}</span>
        {event.booked && <span className="book-cancel">Cancel</span>}
      </button>
      {open && <BookingDialog event={event} onClose={() => setOpen(false)} onBooked={onChange} />}
    </>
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
    ['Booking here', bookingLine(event)],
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
