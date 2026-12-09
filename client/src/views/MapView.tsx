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
import { districtName, formatKm, plural } from '../utils/format';

export default function MapView() {
  const { filtered, loading, venues, ref, filters, jersey } = useData();

  const markers: MapMarker[] = useMemo(
    () =>
      filtered.map((v) => ({
        id: v.id,
        lat: v.latitude,
        lng: v.longitude,
        title: v.name,
        subtitle: `${districtName(v.district)} · ${plural(v.eventCount, 'event')} · ${formatKm(v.distance)} from ${ref.label}`,
        count: v.eventCount,
        num: jersey.get(v.id),
        href: `/locations/${v.id}`,
      })),
    [filtered, ref, jersey]
  );

  return (
    <div className="page">
      <PageHeader title="Map" icon="map" meta={venues.length ? [{ icon: 'pin', text: `${filtered.length} of ${venues.length} venues shown` }] : undefined} actions={<LastUpdated />}>
        Each ball is a venue, numbered as in the venue table. Click one, then Open venue.
      </PageHeader>
      {loading && !venues.length ? (
        <Spinner label="Loading map…" />
      ) : (
        <>
          <FilterBar />
          <div className="map-stage">
            <LeafletMap markers={markers} reference={ref} radiusKm={filters.maxKm} height="max(480px, calc(100vh - 340px))" label="Map of all venues" />
            <ol className="map-legend" aria-label="Venues on the map">
              {[...filtered]
                .sort((a, b) => (jersey.get(a.id) ?? 0) - (jersey.get(b.id) ?? 0))
                .map((v) => (
                  <li key={v.id}>
                    <a href={`/locations/${v.id}`}>
                      <span className="legend-ball">{String(jersey.get(v.id) ?? 0).padStart(2, '0')}</span>
                      <span className="legend-name">{v.name}</span>
                      <span className="legend-count">{v.eventCount}</span>
                    </a>
                  </li>
                ))}
            </ol>
          </div>
        </>
      )}
    </div>
  );
}
