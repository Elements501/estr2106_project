/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Extra features: an events browser across all venues (search, venue / type / free filters,
 * sort by date or popularity), and an "I'm feeling lucky" random event picker, played as
 * a ball served across a court of the venues (PixiJS) before the pick is shown.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import { EmptyState, Modal, PageHeader, Spinner } from '../components/Common';
import { BookButton, EventDetail, FixtureList, LikeButton } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { ActivityChip } from '../components/Pictogram';
import { themeHex } from '../fx/court';
import { useData } from '../state/data';
import { useToast } from '../state/toast';
import type { EventItem } from '../types';

const PAGE = 40;
type SortMode = 'date' | 'likes' | 'booked' | 'title';

/** Full-screen court where the lucky ball is served; calls onDone when it lands (or is skipped). */
function LuckyStage({ event, onDone }: { event: EventItem; onDone: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const { venues, jersey } = useData();
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let handle: { destroy: () => void } | null = null;
    let alive = true;
    const finish = () => alive && done.current();
    const zones = [...venues]
      .sort((a, b) => (jersey.get(a.id) ?? 0) - (jersey.get(b.id) ?? 0))
      .map((v) => ({ id: v.id, num: jersey.get(v.id) ?? 0, name: v.name }));
    import('../fx/luckyDraw')
      .then(({ startLuckyDraw }) =>
        startLuckyDraw(host.current!, {
          zones,
          targetId: event.venueId,
          colors: {
            floor: themeHex('--scene-floor', '#2f5d50'),
            line: themeHex('--scene-ink', '#2a1d12'),
            teal: themeHex('--teal', '#2cc4b2'),
            text: themeHex('--scene-ink', '#2a1d12'),
            jersey: themeHex('--scene-ink', '#173b31'),
            basketball: themeHex('--paint-basketball', '#d0452f'),
            volleyball: themeHex('--paint-volleyball', '#e8b923'),
          },
          onDone: finish,
        })
      )
      .then((h) => {
        if (alive) handle = h;
        else h.destroy();
      })
      .catch(finish); // no WebGL or the chunk failed: show the pick straight away
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish();
    document.addEventListener('keydown', onKey);
    return () => {
      alive = false;
      document.removeEventListener('keydown', onKey);
      handle?.destroy();
    };
  }, [event, venues, jersey]);

  return (
    <div className="lucky-stage" role="dialog" aria-modal="true" aria-label="Drawing a random event" onClick={() => done.current()}>
      <div ref={host} className="lucky-canvas" />
      <p className="lucky-hint">
        Serving across {venues.length} venues… <button type="button" className="link-btn">Skip</button>
      </p>
    </div>
  );
}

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
  const [drawing, setDrawing] = useState(false);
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
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setDrawing(!reduced);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setRolling(false);
    }
  };
  const landed = useCallback(() => setDrawing(false), []);

  return (
    <div className="page">
      <PageHeader
        title="Events"
        icon="calendar"
        meta={
          events
            ? [
                { icon: 'layers', text: `${events.length} programmes` },
                { icon: 'building', text: `${venues.length} venues` },
                { icon: 'tag', text: `${types.length} activity types` },
              ]
            : undefined
        }
        actions={
          <button className="btn btn-primary btn-lucky" onClick={feelingLucky} disabled={rolling || !events}>
            <Icon name="dice" /> {rolling ? 'Serving…' : "I'm feeling lucky"}
          </button>
        }
      >
        Every recreation and sports programme at the venues, by date. Like the ones you enjoy and book a place.
      </PageHeader>

      {error ? (
        <EmptyState icon="alert" title="Could not load events">
          {error}
        </EmptyState>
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
              <span className="field-label ico-label"><Icon name="building" size={14} />Venue</span>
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
              <span className="field-label ico-label"><Icon name="tag" size={14} />Type</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All types</option>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label ico-label"><Icon name="sort" size={14} />Sort</span>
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
              <FixtureList events={shown.slice(0, limit)} onChange={update} grouped={sort === 'date'} />
              {shown.length > limit && (
                <div className="load-more">
                  <button className="btn" onClick={() => setLimit((l) => l + PAGE)}>
                    Show {Math.min(PAGE, shown.length - limit)} more ({shown.length - limit} left)
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon="calendar" title="No events match these filters" />
          )}
        </>
      )}

      {lucky && drawing && <LuckyStage event={lucky} onDone={landed} />}
      {lucky && !drawing && (
        <Modal
          title="Your random pick"
          onClose={() => setLucky(null)}
          wide
          footer={
            <>
              <button className="btn btn-ghost" onClick={feelingLucky} disabled={rolling}>
                <Icon name="dice" /> Serve again
              </button>
              <a className="btn btn-primary" href={`/locations/${lucky.venueId}`}>
                Go to venue
              </a>
            </>
          }
        >
          <div className="lucky-pick">
            <ActivityChip type={lucky.activityType} />
            <h3 className="lucky-title">{lucky.title}</h3>
            <EventDetail event={lucky} />
            <div className="lucky-actions">
              <LikeButton event={lucky} onChange={update} />
              <BookButton event={lucky} onChange={update} primary />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
