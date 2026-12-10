/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Locations table: each name links to its single-location view; columns are sortable by
 * name, district, distance, number of events and rating (click a header; click again to reverse).
 * The jersey number button selects the venue on the map (the teal selection line).
 */
import { useState } from 'react';
import { useData, type VenueWithDistance } from '../state/data';
import { useToast } from '../state/toast';
import type { SortKey } from '../types';
import { districtName, formatKm } from '../utils/format';
import { Icon, type IconName } from './Icon';
import { RatingFigure } from './Stars';

export function FavButton({ id, isFavourite, compact = false }: { id: string; isFavourite: boolean; compact?: boolean }) {
  const { setFavourite } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    setBusy(true);
    try {
      await setFavourite(id, !isFavourite);
      toast(isFavourite ? 'Removed from favourites' : 'Added to favourites');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const label = isFavourite ? 'Remove from favourites' : 'Add to favourites';
  return (
    <button
      type="button"
      className={`fav-btn ${isFavourite ? 'on' : ''} ${compact ? 'icon-btn' : 'btn btn-ghost'}`}
      onClick={toggle}
      disabled={busy}
      aria-pressed={isFavourite}
      aria-label={label}
      title={label}
    >
      <Icon name="star" filled={isFavourite} />
      {!compact && <span>{isFavourite ? 'Favourite' : 'Add to favourites'}</span>}
    </button>
  );
}

const COLUMNS: { key: SortKey; label: string; icon: IconName; className?: string }[] = [
  { key: 'name', label: 'Venue', icon: 'building' },
  { key: 'district', label: 'District', icon: 'pin', className: 'col-district' },
  { key: 'distance', label: 'Distance', icon: 'ruler', className: 'num col-distance' },
  { key: 'events', label: 'Events', icon: 'calendar', className: 'num col-events' },
  { key: 'rating', label: 'Rating', icon: 'star', className: 'num col-rating' },
];

export function VenueTable({
  rows,
  onHover,
  selectedId,
  onSelect,
}: {
  rows: VenueWithDistance[];
  onHover?: (id: string | null) => void;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}) {
  const { filters, setFilters, ref, jersey, venues } = useData();
  const maxEvents = Math.max(1, ...venues.map((v) => v.eventCount));

  const sortBy = (key: SortKey) => {
    if (filters.sortKey === key) setFilters({ sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' });
    else setFilters({ sortKey: key, sortDir: key === 'events' || key === 'rating' ? 'desc' : 'asc' });
  };

  return (
    <div className="table-wrap">
      <table className="table venue-table">
        <thead>
          <tr>
            <th className="col-no">
              <span className="sr-only">Number (select on map)</span>
            </th>
            {COLUMNS.map((c) => {
              const on = filters.sortKey === c.key;
              return (
                <th key={c.key} className={c.className} aria-sort={on ? (filters.sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" className={`sort-btn ${on ? 'on' : ''}`} onClick={() => sortBy(c.key)}>
                    <Icon name={c.icon} size={15} className="th-icon" />
                    {c.label}
                    <Icon name={on ? (filters.sortDir === 'asc' ? 'up' : 'down') : 'sort'} size={14} />
                  </button>
                </th>
              );
            })}
            <th className="col-fav">
              <span className="sr-only">Favourite</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v) => {
            const num = String(jersey.get(v.id) ?? 0).padStart(2, '0');
            const selected = v.id === selectedId;
            return (
              <tr
                key={v.id}
                data-venue={v.id}
                aria-selected={selected}
                className={selected ? 'selected' : ''}
                onMouseEnter={() => onHover?.(v.id)}
                onMouseLeave={() => onHover?.(null)}
              >
                <td className="col-no">
                  <button
                    type="button"
                    className="jersey"
                    aria-pressed={selected}
                    aria-label={`${selected ? 'Deselect' : 'Show'} ${v.name} on the map`}
                    title="Show on map"
                    onClick={() => onSelect?.(selected ? null : v.id)}
                  >
                    {num}
                  </button>
                </td>
                <td>
                  <a className="venue-link" href={`/locations/${v.id}`}>
                    {v.name}
                  </a>
                  <div className="cell-sub only-mobile">
                    {districtName(v.district)} · {formatKm(v.distance)}
                  </div>
                </td>
                <td className="col-district">{districtName(v.district)}</td>
                <td className="num col-distance" title={`from ${ref.label}`}>
                  {formatKm(v.distance)}
                </td>
                <td className="num col-events">
                  <span className="extent" aria-hidden="true">
                    <span style={{ width: `${(v.eventCount / maxEvents) * 100}%` }} />
                  </span>
                  {v.eventCount}
                </td>
                <td className="num col-rating">
                  <RatingFigure rating={v.rating} count={v.ratingCount} />
                </td>
                <td className="col-fav">
                  <FavButton id={v.id} isFavourite={v.isFavourite} compact />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
