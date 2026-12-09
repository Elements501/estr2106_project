/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Extra feature: event booking system - the user's bookings, with cancel.
 */
import { Icon } from '../components/Icon';
import { useEffect, useState } from 'react';
import { api } from '../api';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { ActivityChip } from '../components/Pictogram';
import { useToast } from '../state/toast';
import type { Booking } from '../types';
import { eventDates, eventFee, formatDateTime, plural } from '../utils/format';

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
      <PageHeader title="My bookings" icon="ticket" meta={list ? [{ icon: 'ticket', text: plural(list.length, 'booking') }] : undefined}>
        Places you booked in this app. Bookings are kept in the app's database, not sent to LCSD.
      </PageHeader>
      {error ? (
        <EmptyState icon="alert" title="Could not load bookings">
          {error}
        </EmptyState>
      ) : list === null ? (
        <Spinner />
      ) : list.length === 0 ? (
        <EmptyState title="No bookings yet">
          <p>Find a programme under Events and press Book.</p>
          <a className="btn btn-primary" href="/events">
            Browse events
          </a>
        </EmptyState>
      ) : (
        <ul className="fixtures bookings">
          {list.map((b) => (
            <li key={b.id} className="fixture is-booked">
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
                    <a className="fx-venue ico-label" href={`/locations/${b.event.venueId}`}>
                      <Icon name="pin" size={14} />
                      {b.event.venueName}
                    </a>
                    {b.event.days && <span className="fx-run">{b.event.days}</span>}
                  </div>
                </div>
                <div className="fx-fee">{eventFee(b.event) || '—'}</div>
                <span className="places">
                  <span className="places-num">{formatDateTime(b.bookedAt)}</span>
                  <span className="places-word">booked on</span>
                </span>
                <div className="fx-actions">
                  <button className="btn btn-danger btn-sm" onClick={() => cancel(b)}>
                    Cancel booking
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
