/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Filters by keyword, area (district) and distance ("within x km", a slider whose far
 * right end means any distance), and where distances are measured from: CUHK, the
 * user's location, or a point picked on the map.
 * They write to shared state, so the table and the map update instantly, no reload.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { CUHK, MY_LOCATION, PICKED_POINT, useData } from '../state/data';
import { useToast } from '../state/toast';
import { Icon } from './Icon';
import { districtName } from '../utils/format';

/** slider range; the last stop means "any distance" */
export const KM_MIN = 1;
export const KM_ANY = 40;

export function FilterBar() {
  const { filters, setFilters, resetFilters, districts, ref, setRef, picking, setPicking, filtered, venues } = useData();
  const toast = useToast();
  const [locating, setLocating] = useState(false);
  const active = !!(filters.keyword || filters.district || filters.maxKm !== null);
  const km = filters.maxKm === null ? KM_ANY : Math.min(KM_ANY, Math.max(KM_MIN, Math.round(filters.maxKm)));

  // Esc leaves "pick on map"; leaving the page does too
  useEffect(() => {
    if (!picking) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPicking(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [picking, setPicking]);
  useEffect(() => () => setPicking(false), [setPicking]);

  const useMyLocation = () => {
    setPicking(false);
    if (!navigator.geolocation) {
      toast('Your browser does not support location access.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRef({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: MY_LOCATION });
        setLocating(false);
        toast('Distances are now measured from your location.');
      },
      () => {
        setLocating(false);
        toast(`Location permission denied - still measuring from ${ref.label}.`, 'error');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const startPicking = () => {
    if (picking) {
      setPicking(false);
      return;
    }
    setPicking(true);
    // on narrow screens the map sits below the table: bring it into view
    const frame = document.querySelector<HTMLElement>('.map-frame');
    if (frame) {
      const r = frame.getBoundingClientRect();
      if (r.top > window.innerHeight - 120 || r.bottom < 120) frame.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const from = picking ? 'pick' : ref.label === CUHK.label ? 'cuhk' : ref.label === MY_LOCATION ? 'me' : ref.label === PICKED_POINT ? 'pick' : '';

  return (
    <>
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

        <label className="field field-range">
          <span className="field-label ico-label range-label">
            <Icon name="ruler" size={14} />
            Within <strong>{filters.maxKm === null ? 'any distance' : `${km} km`}</strong>
          </span>
          <input
            type="range"
            min={KM_MIN}
            max={KM_ANY}
            step={1}
            value={km}
            style={{ '--fill': `${((km - KM_MIN) / (KM_ANY - KM_MIN)) * 100}%` } as CSSProperties}
            aria-valuetext={filters.maxKm === null ? 'Any distance' : `Within ${km} kilometres`}
            onChange={(e) => {
              const v = Number(e.target.value);
              setFilters({ maxKm: v >= KM_ANY ? null : v });
            }}
          />
        </label>

        <div className="field ref-field">
          <span className="field-label ico-label" id="ref-label">
            <Icon name="locate" size={14} />
            Measure distance from
          </span>
          <div className="segmented" role="group" aria-labelledby="ref-label">
            <button type="button" className={from === 'cuhk' ? 'on' : ''} aria-pressed={from === 'cuhk'} onClick={() => setRef(CUHK)}>
              CUHK
            </button>
            <button type="button" className={from === 'me' ? 'on' : ''} aria-pressed={from === 'me'} onClick={useMyLocation} disabled={locating}>
              <Icon name="locate" size={14} /> {locating ? 'Locating…' : 'Use my location'}
            </button>
            <button type="button" className={from === 'pick' ? 'on' : ''} aria-pressed={from === 'pick'} onClick={startPicking}>
              <Icon name="pin" size={14} /> Pick on map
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
      {picking && (
        <div className="alert alert-info pick-hint" role="status">
          <Icon name="pin" size={16} />
          <span>Click anywhere on the map to set your starting point. Press Esc to cancel.</span>
          <button type="button" className="link-btn" onClick={() => setPicking(false)}>
            Cancel
          </button>
        </div>
      )}
    </>
  );
}
