/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * User action 1 + 3: all locations in a sortable table (links to single locations),
 * with keyword / area / distance filters that update the table AND the map instantly.
 * Selecting a venue (its number, or its pin) draws the teal selection line to the map.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EmptyState, LastUpdated, PageHeader, Spinner } from '../components/Common';
import { FilterBar } from '../components/FilterBar';
import { LeafletMap, type MapMarker } from '../components/LeafletMap';
import { SelectionLine } from '../components/SelectionLine';
import { VenueTable } from '../components/VenueTable';
import { PICKED_POINT, useData } from '../state/data';
import { useToast } from '../state/toast';
import { districtName, formatKm, plural } from '../utils/format';

export default function LocationsView() {
  const { filtered, loading, error, venues, reload, ref, setRef, filters, resetFilters, jersey, picking } = useData();
  const toast = useToast();
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [map, setMap] = useState<any>(null);
  const splitRef = useRef<HTMLDivElement>(null);

  // a filtered-out venue cannot stay selected
  useEffect(() => {
    if (selected && !filtered.some((v) => v.id === selected)) setSelected(null);
  }, [filtered, selected]);

  const markers: MapMarker[] = useMemo(
    () =>
      filtered.map((v) => ({
        id: v.id,
        lat: v.latitude,
        lng: v.longitude,
        title: v.name,
        subtitle: `${districtName(v.district)} · ${plural(v.eventCount, 'event')} · ${formatKm(v.distance)}`,
        count: v.eventCount,
        num: jersey.get(v.id),
        href: `/locations/${v.id}`,
      })),
    [filtered, jersey]
  );

  const pick = useCallback(
    (lat: number, lng: number) => {
      setRef({ lat, lng, label: PICKED_POINT });
      toast('Distances are now measured from the point you picked.');
    },
    [setRef, toast]
  );

  const totalEvents = venues.reduce((n, v) => n + v.eventCount, 0);
  const districtCount = new Set(venues.map((v) => v.district)).size;
  const sel = filtered.find((v) => v.id === selected);

  return (
    <div className="page">
      <PageHeader
        title="Venues"
        icon="building"
        meta={
          venues.length
            ? [
                { icon: 'building', text: `${venues.length} venues` },
                { icon: 'layers', text: `${totalEvents} programmes` },
                { icon: 'pin', text: `${districtCount} districts` },
              ]
            : undefined
        }
        actions={<LastUpdated />}
      >
        LCSD sports centres. Press a number to find the venue on the map, or open a venue for its programmes and comments.
      </PageHeader>

      {loading && !venues.length ? (
        <Spinner label="Loading venues…" />
      ) : error ? (
        <EmptyState icon="alert" title="Could not load venues">
          <p>{error}</p>
          <button className="btn" onClick={reload}>
            Try again
          </button>
        </EmptyState>
      ) : (
        <>
          <FilterBar />
          <div className="split" ref={splitRef}>
            <div className="split-main">
              {filtered.length ? (
                <VenueTable rows={filtered} onHover={setHover} selectedId={selected} onSelect={setSelected} />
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
                activeId={selected || hover}
                height="100%"
                className="sticky-map"
                label="Map of filtered venues"
                onMap={setMap}
                onPick={setSelected}
                onMapClick={picking ? pick : null}
              />
            </div>
            <SelectionLine containerRef={splitRef} selectedId={selected} map={map} />
          </div>
          <p className="sr-only" aria-live="polite">
            {sel ? `${sel.name} selected, ${plural(sel.eventCount, 'event')}, ${formatKm(sel.distance)} away.` : ''}
          </p>
        </>
      )}
    </div>
  );
}
