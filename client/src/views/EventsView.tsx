/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Extra features: an events browser across all venues (search, venue / type / free filters,
 * sort by date or popularity), and an "I'm feeling lucky" random event picker.
 */
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, Modal, PageHeader, Spinner } from '../components/Common';
import { EventCard } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { useToast } from '../state/toast';
import type { EventItem } from '../types';

const PAGE = 24;
type SortMode = 'date' | 'likes' | 'booked' | 'title';

export default function EventsView() {
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [venue, setVenue] = useState('');
  const [type, setType] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [sort, setSort] = useState<SortMode>('date');
  const [limit, setLimit] = useState(PAGE);
  const [lucky, setLucky] = useState<EventItem | null>(null);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    api
      .events()
      .then((r) => setEvents(r.events))
      .catch((e) => setError((e as Error).message));
  }, []);

  useEffect(() => setLimit(PAGE), [q, venue, type, freeOnly, sort]);

  const venues = useMemo(() => [...new Map((events || []).map((e) => [e.venueId, e.venueName])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [events]);
  const types = useMemo(() => [...new Set((events || []).map((e) => e.activityType).filter(Boolean))].sort(), [events]);

  const shown = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const list = (events || []).filter((e) => {
      if (kw && !`${e.title} ${e.activityType} ${e.venueName} ${e.targetGroup}`.toLowerCase().includes(kw)) return false;
      if (venue && e.venueId !== venue) return false;
      if (type && e.activityType !== type) return false;
      if (freeOnly && e.fee !== 0) return false;
      return true;
    });
    const cmp: Record<SortMode, (a: EventItem, b: EventItem) => number> = {
      date: (a, b) => `${a.startDate}${a.startTime}`.localeCompare(`${b.startDate}${b.startTime}`),
      likes: (a, b) => b.likeCount - a.likeCount || a.title.localeCompare(b.title),
      booked: (a, b) => b.bookingCount - a.bookingCount || a.title.localeCompare(b.title),
      title: (a, b) => a.title.localeCompare(b.title),
    };
    return list.sort(cmp[sort]);
  }, [events, q, venue, type, freeOnly, sort]);

  const update = (e: EventItem) => {
    setEvents((list) => (list || []).map((x) => (x.id === e.id ? e : x)));
    setLucky((l) => (l && l.id === e.id ? e : l));
  };

  const feelingLucky = async () => {
    setRolling(true);
    try {
      const r = await api.randomEvent();
      setLucky(r.event);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setRolling(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Programmes"
        title="All events"
        actions={
          <button className="btn btn-accent" onClick={feelingLucky} disabled={rolling}>
            <Icon name="dice" /> {rolling ? 'Rolling…' : "I'm feeling lucky"}
          </button>
        }
      >
        Every recreation and sports programme at the 10 venues. Like the ones you enjoy and book a place.
      </PageHeader>

      {error ? (
        <EmptyState title="Could not load events">{error}</EmptyState>
      ) : events === null ? (
        <Spinner label="Loading events…" />
      ) : (
        <>
          <section className="filter-bar" aria-label="Filter events">
            <label className="field field-search">
              <span className="sr-only">Keyword</span>
              <Icon name="search" />
              <input type="search" placeholder="Search events, activity types, venues…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Venue</span>
              <select value={venue} onChange={(e) => setVenue(e.target.value)}>
                <option value="">All venues</option>
                {venues.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Type</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All types</option>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)}>
                <option value="date">Date</option>
                <option value="likes">Most liked</option>
                <option value="booked">Most booked</option>
                <option value="title">Title</option>
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} /> Free only
            </label>
            <div className="filter-summary">
              <span>
                <strong>{shown.length}</strong> of {events.length} events
              </span>
            </div>
          </section>

          {shown.length ? (
            <>
              <div className="event-grid">
                {shown.slice(0, limit).map((e) => (
                  <EventCard key={e.id} event={e} onChange={update} showVenue />
                ))}
              </div>
              {shown.length > limit && (
                <div className="load-more">
                  <button className="btn" onClick={() => setLimit((l) => l + PAGE)}>
                    Show more ({shown.length - limit} left)
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon="calendar" title="No events match these filters" />
          )}
        </>
      )}

      {lucky && (
        <Modal
          title="Your random pick"
          onClose={() => setLucky(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={feelingLucky} disabled={rolling}>
                <Icon name="dice" /> Roll again
              </button>
              <a className="btn btn-primary" href={`/locations/${lucky.venueId}`}>
                Go to venue
              </a>
            </>
          }
        >
          <div className="lucky-wrap">
            <EventCard event={lucky} onChange={update} showVenue />
          </div>
        </Modal>
      )}
    </div>
  );
}
