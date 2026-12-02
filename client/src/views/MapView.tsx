/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * User action 2: all locations on a map, each marker linking to its single-location view.
 * Uses the same filters as the table view.
 */
import { useMemo } from 'react';
import { LastUpdated, PageHeader, Spinner } from '../components/Common';
import { FilterBar } from '../components/FilterBar';
import { LeafletMap, type MapMarker } from '../components/LeafletMap';
import { useData } from '../state/data';
import { formatKm, plural } from '../utils/format';

export default function MapView() {
  const { filtered, loading, venues, ref, filters } = useData();

  const markers: MapMarker[] = useMemo(
    () =>
      filtered.map((v) => ({
        id: v.id,
        lat: v.latitude,
        lng: v.longitude,
        title: v.name,
        subtitle: `${v.district} · ${plural(v.eventCount, 'event')} · ${formatKm(v.distance)} from ${ref.label}`,
        count: v.eventCount,
        href: `/locations/${v.id}`,
      })),
    [filtered, ref]
  );

  return (
    <div className="page">
      <PageHeader eyebrow="Explore" title="Venue map" actions={<LastUpdated />}>
        Each pin shows the number of events at that venue. Click a pin, then "Open venue".
      </PageHeader>
      {loading && !venues.length ? (
        <Spinner label="Loading map…" />
      ) : (
        <>
          <FilterBar />
          <LeafletMap markers={markers} reference={ref} radiusKm={filters.maxKm} height="max(460px, calc(100vh - 360px))" label="Map of all venues" />
          <ul className="map-legend">
            {filtered.map((v) => (
              <li key={v.id}>
                <a href={`/locations/${v.id}`}>
                  <span className="count-badge">{v.eventCount}</span> {v.name}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
