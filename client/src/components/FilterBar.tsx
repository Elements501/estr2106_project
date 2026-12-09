/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Filters by keyword, area (district) and distance ("within x km").
 * They write to shared state, so the table and the map update instantly, no reload.
 */
import { districtName } from '../utils/format';
import { useState } from 'react';
import { CUHK, useData } from '../state/data';
import { useToast } from '../state/toast';
import { Icon } from './Icon';

const DISTANCES = [1, 2, 5, 10, 15, 20, 30];

export function FilterBar() {
  const { filters, setFilters, resetFilters, districts, ref, setRef, filtered, venues } = useData();
  const toast = useToast();
  const [locating, setLocating] = useState(false);
  const active = !!(filters.keyword || filters.district || filters.maxKm !== null);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast('Your browser does not support location access.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRef({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'My location' });
        setLocating(false);
        toast('Distances are now measured from your location.');
      },
      () => {
        setLocating(false);
        toast('Location permission denied - still using CUHK.', 'error');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  return (
    <section className="filter-bar" aria-label="Filter venues">
      <label className="field field-search">
        <span className="sr-only">Keyword</span>
        <Icon name="search" />
        <input
          type="search"
          placeholder="Search venue name, district or address…"
          value={filters.keyword}
          onChange={(e) => setFilters({ keyword: e.target.value })}
        />
      </label>

      <label className="field">
        <span className="field-label ico-label"><Icon name="pin" size={14} />Area</span>
        <select value={filters.district} onChange={(e) => setFilters({ district: e.target.value })}>
          <option value="">All districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {districtName(d)}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field-label ico-label"><Icon name="ruler" size={14} />Within</span>
        <select
          value={filters.maxKm === null ? '' : String(filters.maxKm)}
          onChange={(e) => setFilters({ maxKm: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Any distance</option>
          {DISTANCES.map((d) => (
            <option key={d} value={d}>
              {d} km
            </option>
          ))}
        </select>
      </label>

      <div className="field ref-field">
        <span className="field-label ico-label"><Icon name="locate" size={14} />From</span>
        <div className="ref-buttons" role="group" aria-label="Measure distances from">
          <button type="button" className={`chip ${ref.label === CUHK.label ? 'chip-on' : ''}`} onClick={() => setRef(CUHK)}>
            CUHK
          </button>
          <button type="button" className={`chip ${ref.label === 'My location' ? 'chip-on' : ''}`} onClick={useMyLocation} disabled={locating}>
            <Icon name="locate" size={14} /> {locating ? 'Locating…' : 'My location'}
          </button>
        </div>
      </div>

      <div className="filter-summary">
        <span>
          <strong>{filtered.length}</strong> of {venues.length} venues
        </span>
        {active && (
          <button type="button" className="link-btn" onClick={resetFilters}>
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
