/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Locations table: each name links to its single-location view; columns are sortable by
 * name, district, distance and number of events (click a header; click again to reverse).
 */
import { useState } from 'react';
import { useData, type VenueWithDistance } from '../state/data';
import { useToast } from '../state/toast';
import type { SortKey } from '../types';
import { formatKm } from '../utils/format';
import { Icon } from './Icon';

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

const COLUMNS: { key: SortKey; label: string; className?: string }[] = [
  { key: 'name', label: 'Venue' },
  { key: 'district', label: 'District', className: 'col-district' },
  { key: 'distance', label: 'Distance', className: 'num' },
  { key: 'events', label: 'Events', className: 'num' },
];

export function VenueTable({ rows, onHover }: { rows: VenueWithDistance[]; onHover?: (id: string | null) => void }) {
  const { filters, setFilters, ref } = useData();

  const sortBy = (key: SortKey) => {
    if (filters.sortKey === key) setFilters({ sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' });
    else setFilters({ sortKey: key, sortDir: key === 'events' ? 'desc' : 'asc' });
  };

  return (
    <div className="table-wrap">
      <table className="table venue-table">
        <thead>
          <tr>
            <th className="col-fav">
              <span className="sr-only">Favourite</span>
            </th>
            {COLUMNS.map((c) => {
              const on = filters.sortKey === c.key;
              return (
                <th key={c.key} className={c.className} aria-sort={on ? (filters.sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" className={`sort-btn ${on ? 'on' : ''}`} onClick={() => sortBy(c.key)}>
                    {c.label}
                    <Icon name={on ? (filters.sortDir === 'asc' ? 'up' : 'down') : 'sort'} size={14} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((v) => (
            <tr key={v.id} onMouseEnter={() => onHover?.(v.id)} onMouseLeave={() => onHover?.(null)}>
              <td className="col-fav">
                <FavButton id={v.id} isFavourite={v.isFavourite} compact />
              </td>
              <td>
                <a className="venue-link" href={`/locations/${v.id}`}>
                  {v.name}
                </a>
                <div className="cell-sub only-mobile">{v.district}</div>
              </td>
              <td className="col-district">
                <span className="tag">{v.district}</span>
              </td>
              <td className="num" title={`from ${ref.label}`}>
                {formatKm(v.distance)}
              </td>
              <td className="num">
                <span className="count-badge">{v.eventCount}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
