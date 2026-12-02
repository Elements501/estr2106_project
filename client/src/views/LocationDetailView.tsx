/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * User action 4: single location view with (a) a map of the location, (b) location details
 * and (c) user comments. Also: favourite button (action 5) and the venue's events with
 * like / booking (extra features).
 */
import { useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../api';
import { Comments } from '../components/Comments';
import { EmptyState, Spinner } from '../components/Common';
import { EventCard } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { LeafletMap } from '../components/LeafletMap';
import { FavButton } from '../components/VenueTable';
import { useData } from '../state/data';
import type { EventItem, Venue } from '../types';
import { formatKm, plural } from '../utils/format';

type SortMode = 'date' | 'likes' | 'title';

export default function LocationDetailView({ id }: { id: string }) {
  const { venues, withDistance, ref } = useData();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortMode>('date');

  useEffect(() => {
    let alive = true;
    setVenue(null);
    setError(null);
    api
      .location(id)
      .then((r) => {
        if (!alive) return;
        setVenue(r.location);
        setEvents(r.events);
        document.title = `${r.location.name} · CourtSide HK`;
      })
      .catch((e: ApiError) => alive && setError({ status: e.status, message: e.message }));
    return () => {
      alive = false;
    };
  }, [id]);

  // favourite state lives in the shared venue list so every view agrees
  const shared = venues.find((v) => v.id === id);
  const isFavourite = shared ? shared.isFavourite : !!venue?.isFavourite;

  const shown = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const list = events.filter((e) => !kw || `${e.title} ${e.activityType} ${e.targetGroup}`.toLowerCase().includes(kw));
    const cmp: Record<SortMode, (a: EventItem, b: EventItem) => number> = {
      date: (a, b) => `${a.startDate}${a.startTime}`.localeCompare(`${b.startDate}${b.startTime}`),
      likes: (a, b) => b.likeCount - a.likeCount,
      title: (a, b) => a.title.localeCompare(b.title),
    };
    return [...list].sort(cmp[sort]);
  }, [events, q, sort]);

  const updateEvent = (e: EventItem) => setEvents((list) => list.map((x) => (x.id === e.id ? e : x)));

  if (error) {
    return (
      <div className="page">
        <EmptyState icon="pin" title={error.status === 404 ? 'Venue not found' : 'Could not load this venue'}>
          <p>{error.status === 404 ? 'It may have been removed by an admin.' : error.message}</p>
          <a className="btn" href="/locations">
            Back to all venues
          </a>
        </EmptyState>
      </div>
    );
  }
  if (!venue) return <Spinner label="Loading venue…" />;

  const dist = withDistance(venue).distance;

  return (
    <div className="page">
      <a className="back-link" href="/locations">
        <Icon name="back" size={16} /> All venues
      </a>
      <header className="venue-hero">
        <div>
          <div className="eyebrow">
            <Icon name="pin" size={14} /> {venue.district}
          </div>
          <h1>{venue.name}</h1>
          <p className="page-sub">
            {plural(events.length, 'event')} · {formatKm(dist)} from {ref.label}
          </p>
        </div>
        <FavButton id={venue.id} isFavourite={isFavourite} />
      </header>

      <div className="detail-grid">
        <section className="card map-card" aria-label="Location map">
          <LeafletMap
            markers={[{ id: venue.id, lat: venue.latitude, lng: venue.longitude, title: venue.name, subtitle: venue.district, count: events.length }]}
            height={320}
            zoom={16}
            label={`Map of ${venue.name}`}
          />
        </section>

        <section className="card details-card" aria-labelledby="details-h">
          <h2 id="details-h">
            <Icon name="info" /> Location details
          </h2>
          <dl className="details">
            <div>
              <dt>Name</dt>
              <dd>{venue.name}</dd>
            </div>
            <div>
              <dt>District</dt>
              <dd>{venue.district}</dd>
            </div>
            {venue.address && (
              <div>
                <dt>Address</dt>
                <dd>{venue.address}</dd>
              </div>
            )}
            {venue.phone && (
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${venue.phone.replace(/\s/g, '')}`}>{venue.phone}</a>
                </dd>
              </div>
            )}
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">
                {venue.latitude.toFixed(5)}, {venue.longitude.toFixed(5)}
              </dd>
            </div>
            <div>
              <dt>Distance</dt>
              <dd>
                {formatKm(dist)} from {ref.label}
              </dd>
            </div>
            <div>
              <dt>Events</dt>
              <dd>{events.length}</dd>
            </div>
          </dl>
          <a
            className="btn btn-ghost btn-sm"
            href={`https://www.openstreetmap.org/directions?to=${venue.latitude}%2C${venue.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="external" size={15} /> Directions
          </a>
        </section>
      </div>

      <section className="events-section" aria-labelledby="events-h">
        <div className="section-head">
          <h2 id="events-h">Events at this venue</h2>
          <div className="section-tools">
            <label className="field field-search field-sm">
              <Icon name="search" />
              <span className="sr-only">Search events</span>
              <input type="search" placeholder="Filter events…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <label className="field field-sm">
              <span className="field-label">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)}>
                <option value="date">Date</option>
                <option value="likes">Most liked</option>
                <option value="title">Title</option>
              </select>
            </label>
          </div>
        </div>
        {shown.length ? (
          <div className="event-grid">
            {shown.map((e) => (
              <EventCard key={e.id} event={e} onChange={updateEvent} />
            ))}
          </div>
        ) : (
          <EmptyState icon="calendar" title={events.length ? 'No events match your search' : 'No events at this venue'} />
        )}
      </section>

      <Comments locationId={venue.id} />
    </div>
  );
}
