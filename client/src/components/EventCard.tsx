/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * One event (activity) card with the extra features:
 *  - like button (Facebook-style, count visible to everyone)
 *  - booking button (book / cancel, capacity = the programme's quota)
 */
import { useState } from 'react';
import { api } from '../api';
import { useToast } from '../state/toast';
import type { EventItem } from '../types';
import { eventAge, eventDates, eventFee, eventTimes } from '../utils/format';
import { Icon } from './Icon';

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
      window.setTimeout(() => setPop(false), 450);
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
      aria-label={event.liked ? 'Unlike' : 'Like'}
    >
      <Icon name="heart" filled={event.liked} />
      <span>{event.likeCount}</span>
      <span className="like-word">{event.liked ? 'Liked' : 'Like'}</span>
    </button>
  );
}

export function BookButton({ event, onChange }: { event: EventItem; onChange: (e: EventItem) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const full = event.capacity !== null && event.bookingCount >= event.capacity && !event.booked;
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
        toast('Booked! See it under "My bookings".');
      }
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className={`btn btn-sm ${event.booked ? 'btn-ghost' : 'btn-primary'}`} onClick={toggle} disabled={busy || full}>
      <Icon name="ticket" size={15} />
      {full ? 'Fully booked' : event.booked ? 'Cancel booking' : 'Book a place'}
    </button>
  );
}

export function capacityText(e: EventItem) {
  if (e.capacity === null) return `${e.bookingCount} booked`;
  return `${e.bookingCount} / ${e.capacity} booked`;
}

export function EventCard({ event, onChange, showVenue = false }: { event: EventItem; onChange: (e: EventItem) => void; showVenue?: boolean }) {
  const facts = [eventAge(event), event.targetGroup, eventFee(event)].filter(Boolean);
  return (
    <article className="event-card">
      <div className="event-top">
        {event.activityType && <span className="tag tag-accent">{event.activityType}</span>}
        {event.enrolMethod && <span className="tag">{event.enrolMethod}</span>}
      </div>
      <h3 className="event-title">{event.title}</h3>
      {showVenue && (
        <a className="event-venue" href={`/locations/${event.venueId}`}>
          <Icon name="pin" size={15} /> {event.venueName}
        </a>
      )}
      <dl className="event-meta">
        <div>
          <dt>
            <Icon name="calendar" size={15} />
            <span className="sr-only">Dates</span>
          </dt>
          <dd>
            {eventDates(event)}
            {event.days && <span className="muted"> · {event.days}</span>}
          </dd>
        </div>
        {eventTimes(event) && (
          <div>
            <dt>
              <Icon name="clock" size={15} />
              <span className="sr-only">Time</span>
            </dt>
            <dd>{eventTimes(event)}</dd>
          </div>
        )}
        {facts.length > 0 && (
          <div>
            <dt>
              <Icon name="users" size={15} />
              <span className="sr-only">Who</span>
            </dt>
            <dd>{facts.join(' · ')}</dd>
          </div>
        )}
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
      <div className="event-presenter">
        Presented by <strong>{event.presenter}</strong>
      </div>
      <div className="event-actions">
        <LikeButton event={event} onChange={onChange} />
        <span className="capacity">{capacityText(event)}</span>
        <BookButton event={event} onChange={onChange} />
        {event.url && (
          <a className="icon-btn" href={event.url} target="_blank" rel="noopener noreferrer" title="Open on LCSD SmartPLAY" aria-label="Open on LCSD SmartPLAY">
            <Icon name="external" />
          </a>
        )}
      </div>
    </article>
  );
}
