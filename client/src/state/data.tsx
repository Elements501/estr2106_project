/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Shared app data for logged-in users:
 *  - the locations (venues) list and the dataset "last updated" time, cached once
 *  - the filters (keyword / area / distance / sort), shared by the list and the map views
 *    so switching views keeps the same filtered set
 *  - the reference point used for distances (CUHK by default, the user's GPS position, or a
 *    point picked on the map); kept for the browser session like the filters
 *  - whether the user is currently picking that point on a map
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api';
import type { Filters, Meta, RefPoint, Venue } from '../types';
import { distanceKm } from '../utils/format';
import { useAuth } from './auth';

export interface VenueWithDistance extends Venue {
  distance: number;
}

interface DataState {
  venues: Venue[];
  meta: Meta | null;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  reloadMeta: () => Promise<void>;
  setFavourite: (id: string, fav: boolean) => Promise<void>;
  /** patch one venue in the shared list (e.g. its rating after a new comment) */
  patchVenue: (id: string, patch: Partial<Venue>) => void;
  filters: Filters;
  setFilters: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
  ref: RefPoint;
  setRef: (r: RefPoint) => void;
  /** "Pick on map" mode: the next click on a venue map sets the reference point */
  picking: boolean;
  setPicking: (on: boolean) => void;
  districts: string[];
  filtered: VenueWithDistance[];
  withDistance: (v: Venue) => VenueWithDistance;
  /** stable jersey number per venue (alphabetical, 1..n), shared by table rows and map pins */
  jersey: Map<string, number>;
}

export const CUHK: RefPoint = { lat: 22.4196, lng: 114.2068, label: 'CUHK' };
export const MY_LOCATION = 'My location';
export const PICKED_POINT = 'Picked point';
const DEFAULT_FILTERS: Filters = { keyword: '', district: '', maxKm: null, sortKey: 'name', sortDir: 'asc' };
const KEY = 'courtside-filters';
const REF_KEY = 'courtside-ref';
const SORT_KEYS: Filters['sortKey'][] = ['name', 'district', 'distance', 'events', 'rating'];

function loadFilters(): Filters {
  try {
    const f = { ...DEFAULT_FILTERS, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') } as Filters;
    // anything odd in storage falls back to the defaults
    if (typeof f.keyword !== 'string') f.keyword = '';
    if (typeof f.district !== 'string') f.district = '';
    if (f.maxKm !== null && !(typeof f.maxKm === 'number' && f.maxKm > 0)) f.maxKm = null;
    if (!SORT_KEYS.includes(f.sortKey)) f.sortKey = 'name';
    if (f.sortDir !== 'asc' && f.sortDir !== 'desc') f.sortDir = 'asc';
    return f;
  } catch {
    return DEFAULT_FILTERS;
  }
}

function loadRef(): RefPoint {
  try {
    const r = JSON.parse(sessionStorage.getItem(REF_KEY) || 'null');
    if (r && Number.isFinite(r.lat) && Number.isFinite(r.lng) && typeof r.label === 'string') return { lat: r.lat, lng: r.lng, label: r.label };
  } catch {
    /* ignore */
  }
  return CUHK;
}

const DataContext = createContext<DataState | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFiltersState] = useState<Filters>(loadFilters);
  const [ref, setRefState] = useState<RefPoint>(loadRef);
  const [picking, setPicking] = useState(false);

  const setRef = useCallback((r: RefPoint) => {
    setRefState(r);
    setPicking(false);
    try {
      sessionStorage.setItem(REF_KEY, JSON.stringify(r));
    } catch {
      /* ignore */
    }
  }, []);

  const reloadMeta = useCallback(async () => {
    try {
      setMeta(await api.meta());
    } catch {
      /* shown as unknown */
    }
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [l, m] = await Promise.all([api.locations(), api.meta()]);
      setVenues(l.locations);
      setMeta(m);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  // load once per login; clear on logout
  useEffect(() => {
    if (user) reload();
    else {
      setVenues([]);
      setMeta(null);
      setPicking(false);
    }
  }, [user, reload]);

  const setFavourite = useCallback(async (id: string, fav: boolean) => {
    await (fav ? api.addFavourite(id) : api.removeFavourite(id));
    setVenues((vs) => vs.map((v) => (v.id === id ? { ...v, isFavourite: fav } : v)));
  }, []);

  const patchVenue = useCallback((id: string, patch: Partial<Venue>) => {
    setVenues((vs) => vs.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }, []);

  const setFilters = useCallback((patch: Partial<Filters>) => {
    setFiltersState((f) => {
      const next = { ...f, ...patch };
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => setFilters({ keyword: '', district: '', maxKm: null }), [setFilters]);

  const withDistance = useCallback(
    (v: Venue): VenueWithDistance => ({ ...v, distance: distanceKm(ref.lat, ref.lng, v.latitude, v.longitude) }),
    [ref]
  );

  const jersey = useMemo(() => new Map([...venues].sort((a, b) => a.name.localeCompare(b.name)).map((v, i) => [v.id, i + 1])), [venues]);

  const districts = useMemo(() => [...new Set(venues.map((v) => v.district))].sort(), [venues]);

  const filtered = useMemo(() => {
    const kw = filters.keyword.trim().toLowerCase();
    const list = venues.map(withDistance).filter((v) => {
      if (kw && !`${v.name} ${v.district} ${v.address}`.toLowerCase().includes(kw)) return false;
      if (filters.district && v.district !== filters.district) return false;
      if (filters.maxKm !== null && v.distance > filters.maxKm) return false;
      return true;
    });
    const dir = filters.sortDir === 'asc' ? 1 : -1;
    const cmp: Record<Filters['sortKey'], (a: VenueWithDistance, b: VenueWithDistance) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      district: (a, b) => a.district.localeCompare(b.district) || a.name.localeCompare(b.name),
      distance: (a, b) => a.distance - b.distance,
      events: (a, b) => a.eventCount - b.eventCount || a.name.localeCompare(b.name),
      rating: (a, b) => (a.rating ?? 0) - (b.rating ?? 0) || a.ratingCount - b.ratingCount || a.name.localeCompare(b.name),
    };
    const sorted = list.sort((a, b) => cmp[filters.sortKey](a, b) * dir);
    // venues nobody has rated go last, whichever way the rating sort runs
    return filters.sortKey === 'rating' ? [...sorted.filter((v) => v.rating !== null), ...sorted.filter((v) => v.rating === null)] : sorted;
  }, [venues, filters, withDistance]);

  const value = useMemo(
    () => ({
      venues,
      meta,
      loading,
      error,
      reload,
      reloadMeta,
      setFavourite,
      patchVenue,
      filters,
      setFilters,
      resetFilters,
      ref,
      setRef,
      picking,
      setPicking,
      districts,
      filtered,
      withDistance,
      jersey,
    }),
    [venues, meta, loading, error, reload, reloadMeta, setFavourite, patchVenue, filters, setFilters, resetFilters, ref, setRef, picking, districts, filtered, withDistance, jersey]
  );
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataState {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData outside DataProvider');
  return ctx;
}
