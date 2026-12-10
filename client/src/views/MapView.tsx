/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * User action 2: all locations on a map, each linking to its single-location view.
 * Uses the same filters as the table view. Beside the map, the "On the map" list:
 * pointing at a row lights its ball, pointing at a ball lights its row, and a card on the
 * map shows the venue with an "Open venue" link (click a ball to keep the card open).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EmptyState, LastUpdated, PageHeader, Spinner } from '../components/Common';
import { FilterBar } from '../components/FilterBar';
import { Icon } from '../components/Icon';
import { LeafletMap, type MapMarker } from '../components/LeafletMap';
import { RatingFigure } from '../components/Stars';
import { PICKED_POINT, useData } from '../state/data';
import { useToast } from '../state/toast';
import { districtName, formatKm, plural } from '../utils/format';

export default function MapView() {
  const { filtered, loading, error, reload, venues, ref, setRef, filters, jersey, picking, resetFilters } = useData();
  const toast = useToast();
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  // a venue that is filtered out cannot stay highlighted
  useEffect(() => {
    if (pinned && !filtered.some((v) => v.id === pinned)) setPinned(null);
    if (hover && !filtered.some((v) => v.id === hover)) setHover(null);
  }, [filtered, pinned, hover]);

  const markers: MapMarker[] = useMemo(
    () =>
      filtered.map((v) => ({
        id: v.id,
        lat: v.latitude,
        lng: v.longitude,
        title: v.name,
        subtitle: `${districtName(v.district)} · ${plural(v.eventCount, 'programme')} · ${formatKm(v.distance)} from ${ref.label}`,
        count: v.eventCount,
        num: jersey.get(v.id),
        href: `/locations/${v.id}`,
      })),
    [filtered, ref, jersey]
  );

  const rows = useMemo(() => [...filtered].sort((a, b) => (jersey.get(a.id) ?? 0) - (jersey.get(b.id) ?? 0)), [filtered, jersey]);

  const pick = useCallback(
    (lat: number, lng: number) => {
      setRef({ lat, lng, label: PICKED_POINT });
      toast('Distances are now measured from the point you picked.');
    },
    [setRef, toast]
  );

  const activeId = hover || pinned;
  const card = filtered.find((v) => v.id === activeId);
  const num = (id: string) => String(jersey.get(id) ?? 0).padStart(2, '0');

  return (
    <div className="page">
      <PageHeader title="Map" icon="map" meta={venues.length ? [{ icon: 'pin', text: `${filtered.length} of ${venues.length} venues shown` }] : undefined} actions={<LastUpdated />}>
        Each ball is a venue, numbered as in the venue table. Point at one to see it, then open the venue.
      </PageHeader>
      {loading && !venues.length ? (
        <Spinner label="Loading map…" />
      ) : error && !venues.length ? (
        <EmptyState icon="alert" title="Could not load venues">
          <p>{error}</p>
          <button className="btn" onClick={reload}>
            Try again
          </button>
        </EmptyState>
      ) : (
        <>
          <FilterBar />
          <div className="map-layout">
            <section className="map-main" aria-label="Map of venues">
              <div className="map-stage">
                <LeafletMap
                  markers={markers}
                  reference={ref}
                  radiusKm={filters.maxKm}
                  activeId={activeId}
                  popups={false}
                  onHover={setHover}
                  onPick={(id) => setPinned((p) => (p === id ? null : id))}
                  onMapClick={picking ? pick : null}
                  height="max(480px, calc(100vh - 360px))"
                  label="Map of all venues"
                />
                {card && !picking && (
                  <div className="map-card" aria-live="polite">
                    <span className="legend-ball on" aria-hidden="true">
                      {num(card.id)}
                    </span>
                    <div className="map-card-main">
                      <strong>{card.name}</strong>
                      <span>
                        {districtName(card.district)} · {formatKm(card.distance)} from {ref.label} · {plural(card.eventCount, 'programme')}
                      </span>
                    </div>
                    <a className="btn btn-primary btn-sm" href={`/locations/${card.id}`}>
                      Open venue <Icon name="arrowRight" size={14} />
                    </a>
                    {pinned === card.id && (
                      <button type="button" className="icon-btn" onClick={() => setPinned(null)} aria-label="Close venue card">
                        <Icon name="x" size={16} />
                      </button>
                    )}
                  </div>
                )}
              </div>
              <p className="map-hint">
                {picking
                  ? 'Click anywhere on the map to set your starting point. Press Esc to cancel.'
                  : `Distances are measured from ${ref.label}${filters.maxKm !== null ? `; the dashed circle shows ${filters.maxKm} km` : ''}. Click a ball to keep its card open.`}
              </p>
            </section>

            <section className="map-list" aria-labelledby="onmap-h">
              <h2 id="onmap-h">On the map</h2>
              <p className="map-list-count">
                {filtered.length} of {plural(venues.length, 'venue')}
              </p>
              {rows.length ? (
                <ol className="map-rows">
                  {rows.map((v) => (
                    <li
                      key={v.id}
                      className={`map-row ${v.id === activeId ? 'on' : ''}`}
                      onMouseEnter={() => setHover(v.id)}
                      onMouseLeave={() => setHover(null)}
                    >
                      <span className={`legend-ball ${v.id === activeId ? 'on' : ''}`} aria-hidden="true">
                        {num(v.id)}
                      </span>
                      <span className="map-row-main">
                        <a href={`/locations/${v.id}`} onFocus={() => setHover(v.id)} onBlur={() => setHover(null)}>
                          {v.name}
                        </a>
                        <span className="map-row-sub">
                          {districtName(v.district)}, {formatKm(v.distance)}
                          {v.rating !== null && <RatingFigure rating={v.rating} count={v.ratingCount} />}
                        </span>
                      </span>
                      <span className="map-row-count">
                        <strong>{v.eventCount}</strong>
                        programmes
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="map-empty">
                  <p>No venues match these filters. Widen the distance or clear the search.</p>
                  <button className="btn btn-sm" onClick={resetFilters}>
                    Clear filters
                  </button>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
