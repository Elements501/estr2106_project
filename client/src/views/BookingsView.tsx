/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Extra feature: event booking system - the user's bookings, with cancel.
 */
import { useEffect, useState } from 'react';
import { api } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { Icon } from '../components/Icon';
import { useToast } from '../state/toast';
import type { Booking } from '../types';
import { eventDates, eventTimes, formatDateTime } from '../utils/format';

export default function BookingsView() {
  const toast = useToast();
  const [list, setList] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .bookings()
      .then((r) => setList(r.bookings))
      .catch((e) => setError((e as Error).message));
  }, []);

  const cancel = async (b: Booking) => {
    try {
      await api.cancelBooking(b.event.id);
      setList((l) => (l || []).filter((x) => x.id !== b.id));
      toast('Booking cancelled');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div className="page">
      <PageHeader eyebrow="Your list" title="My bookings">
        Places you booked in this app. Bookings are kept in the app's database, not sent to LCSD.
      </PageHeader>
      {error ? (
        <EmptyState title="Could not load bookings">{error}</EmptyState>
      ) : list === null ? (
        <Spinner />
      ) : list.length === 0 ? (
        <EmptyState icon="ticket" title="No bookings yet">
          <p>Open an event and press "Book a place".</p>
          <a className="btn btn-primary" href="/events">
            Browse events
          </a>
        </EmptyState>
      ) : (
        <ul className="booking-list">
          {list.map((b) => (
            <li key={b.id} className="booking">
              <div className="booking-date" aria-hidden="true">
                <Icon name="ticket" size={22} />
              </div>
              <div className="booking-main">
                <h3>{b.event.title}</h3>
                <a href={`/locations/${b.event.venueId}`} className="event-venue">
                  <Icon name="pin" size={14} /> {b.event.venueName}
                </a>
                <div className="muted small">
                  {eventDates(b.event)}
                  {b.event.days && ` · ${b.event.days}`}
                  {eventTimes(b.event) && ` · ${eventTimes(b.event)}`}
                </div>
                <div className="muted small">Booked {formatDateTime(b.bookedAt)}</div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => cancel(b)}>
                Cancel
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
