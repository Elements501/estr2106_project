/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * User action 1 + 3: all locations in a sortable table (links to single locations),
 * with keyword / area / distance filters that update the table AND the map instantly.
 */
import { useMemo, useState } from 'react';
import { EmptyState, LastUpdated, PageHeader, Spinner } from '../components/Common';
import { FilterBar } from '../components/FilterBar';
import { LeafletMap, type MapMarker } from '../components/LeafletMap';
import { VenueTable } from '../components/VenueTable';
import { useData } from '../state/data';
import { formatKm, plural } from '../utils/format';

export default function LocationsView() {
  const { filtered, loading, error, venues, reload, ref, filters, resetFilters } = useData();
  const [hover, setHover] = useState<string | null>(null);

  const markers: MapMarker[] = useMemo(
    () =>
      filtered.map((v) => ({
        id: v.id,
        lat: v.latitude,
        lng: v.longitude,
        title: v.name,
        subtitle: `${v.district} · ${plural(v.eventCount, 'event')} · ${formatKm(v.distance)}`,
        count: v.eventCount,
        href: `/locations/${v.id}`,
      })),
    [filtered]
  );

  return (
    <div className="page">
      <PageHeader eyebrow="Explore" title="Sports venues" actions={<LastUpdated />}>
        LCSD sports centres and their recreation and sports programmes. Click a venue for details, events and comments.
      </PageHeader>

      {loading && !venues.length ? (
        <Spinner label="Loading venues…" />
      ) : error ? (
        <EmptyState title="Could not load venues">
          <p>{error}</p>
          <button className="btn" onClick={reload}>
            Try again
          </button>
        </EmptyState>
      ) : (
        <>
          <FilterBar />
          <div className="split">
            <div className="split-main">
              {filtered.length ? (
                <VenueTable rows={filtered} onHover={setHover} />
              ) : (
                <EmptyState icon="search" title="No venues match these filters">
                  <button className="btn" onClick={resetFilters}>
                    Clear filters
                  </button>
                </EmptyState>
              )}
            </div>
            <div className="split-side">
              <LeafletMap
                markers={markers}
                reference={ref}
                radiusKm={filters.maxKm}
                activeId={hover}
                height="100%"
                className="sticky-map"
                label="Map of filtered venues"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
