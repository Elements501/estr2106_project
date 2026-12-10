/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * User action 4: single location view with (a) a map of the location, (b) location details
 * and (c) user comments with star ratings. Also: favourite button (action 5), the venue's
 * events with like / booking, current weather near the venue, and feedback to the admin
 * (extra features).
 */
import { useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../api';
import { Comments } from '../components/Comments';
import { EmptyState, PageHeader, Spinner } from '../components/Common';
import { FixtureList } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { LeafletMap } from '../components/LeafletMap';
import { FavButton } from '../components/VenueTable';
import { FeedbackDialog } from '../components/FeedbackDialog';
import { Stars } from '../components/Stars';
import { WeatherBox } from '../components/WeatherBox';
import { useAuth } from '../state/auth';
import { useData } from '../state/data';
import type { EventItem, Venue, VenueRating } from '../types';
import { districtName, formatKm, plural } from '../utils/format';

type SortMode = 'date' | 'likes' | 'title';

export default function LocationDetailView({ id }: { id: string }) {
  const { venues, withDistance, ref, jersey, patchVenue } = useData();
  const { user } = useAuth();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortMode>('date');
  const [feedback, setFeedback] = useState(false);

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

  // a new / edited / deleted comment changes the venue's rating here and in the shared list
  const onRating = (r: VenueRating) => {
    setVenue((v) => (v ? { ...v, ...r } : v));
    patchVenue(id, r);
  };

  if (error) {
    return (
      <div className="page">
        <EmptyState icon="alert" title={error.status === 404 ? 'Venue not found' : 'Could not load this venue'}>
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
  const num = jersey.get(venue.id);

  return (
    <div className="page">
      <a className="back-link" href="/locations">
        <Icon name="back" size={16} /> All venues
      </a>
      <PageHeader
        title={
          <>
            {num !== undefined && <span className="title-jersey">{String(num).padStart(2, '0')}</span>}
            {venue.name}
          </>
        }
        meta={[
          { icon: 'pin', text: districtName(venue.district) },
          { icon: 'layers', text: plural(events.length, 'programme') },
          { icon: 'ruler', text: `${formatKm(dist)} from ${ref.label}` },
        ]}
        actions={<FavButton id={venue.id} isFavourite={isFavourite} />}
      >
        {venue.rating !== null && venue.ratingCount > 0 ? (
          <span className="header-rating">
            <Stars value={venue.rating} size={16} /> <strong>{venue.rating.toFixed(1)}</strong> from {plural(venue.ratingCount, 'rating')}
          </span>
        ) : (
          'No ratings yet.'
        )}
      </PageHeader>

      <div className="detail-split">
        <div className="detail-main">
          <section className="panel details-panel" aria-labelledby="details-h">
            <h2 id="details-h" className="panel-title">
              <Icon name="building" /> Location details
            </h2>
            <dl className="facts facts-wide">
              <div>
                <dt className="ico-label"><Icon name="pin" size={14} />District</dt>
                <dd>{districtName(venue.district)}</dd>
              </div>
              {venue.address && (
                <div className="span-2">
                  <dt className="ico-label"><Icon name="home" size={14} />Address</dt>
                  <dd>{venue.address}</dd>
                </div>
              )}
              {venue.phone && (
                <div>
                  <dt className="ico-label"><Icon name="info" size={14} />Phone</dt>
                  <dd>
                    <a href={`tel:${venue.phone.replace(/\s/g, '')}`}>{venue.phone}</a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="ico-label"><Icon name="locate" size={14} />Coordinates</dt>
                <dd className="mono">
                  {venue.latitude.toFixed(5)}, {venue.longitude.toFixed(5)}
                </dd>
              </div>
              <div>
                <dt className="ico-label"><Icon name="ruler" size={14} />Distance</dt>
                <dd>
                  {formatKm(dist)} from {ref.label}
                </dd>
              </div>
              <div>
                <dt className="ico-label"><Icon name="layers" size={14} />Programmes</dt>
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

          <section className="events-section" aria-labelledby="events-h">
            <div className="section-head">
              <h2 id="events-h" className="section-title">
                <Icon name="calendar" /> Programmes here <span className="section-count">{shown.length}</span>
              </h2>
              <div className="section-tools">
                <label className="field field-search field-sm">
                  <Icon name="search" />
                  <span className="sr-only">Search events</span>
                  <input type="search" placeholder="Filter programmes…" value={q} onChange={(e) => setQ(e.target.value)} />
                </label>
                <label className="field field-sm">
                  <span className="field-label ico-label"><Icon name="sort" size={14} />Sort</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)}>
                    <option value="date">Date</option>
                    <option value="likes">Most liked</option>
                    <option value="title">Title</option>
                  </select>
                </label>
              </div>
            </div>
            {shown.length ? (
              <FixtureList events={shown} onChange={updateEvent} showVenue={false} grouped={sort === 'date'} />
            ) : (
              <EmptyState icon="calendar" title={events.length ? 'No programmes match your search' : 'No programmes at this venue'} />
            )}
          </section>
        </div>

        <aside className="detail-side">
          <section className="map-panel" aria-label="Location map">
            <LeafletMap
              markers={[{ id: venue.id, lat: venue.latitude, lng: venue.longitude, title: venue.name, subtitle: districtName(venue.district), count: events.length, num }]}
              height={320}
              zoom={16}
              label={`Map of ${venue.name}`}
            />
          </section>
          <WeatherBox locationId={venue.id} />
          {user?.role !== 'admin' && (
            <section className="card problem-card" aria-labelledby="problem-h">
              <h2 id="problem-h">Spotted a problem?</h2>
              <p className="muted">Tell the admin about wrong programme details, facility issues or a bug on this page.</p>
              <button type="button" className="btn btn-sm" onClick={() => setFeedback(true)}>
                <Icon name="message" size={15} /> Send feedback
              </button>
            </section>
          )}
          <Comments locationId={venue.id} onRating={onRating} />
        </aside>
      </div>
      {feedback && <FeedbackDialog locationId={venue.id} venueName={venue.name} onClose={() => setFeedback(false)} />}
    </div>
  );
}
