/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Shared app data for logged-in users:
 *  - the locations (venues) list and the dataset "last updated" time, cached once
 *  - the filters (keyword / area / distance / sort), shared by the list and the map views
 *    so switching views keeps the same filtered set
 *  - the reference point used for distances (CUHK by default, or the user's GPS position)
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
  filters: Filters;
  setFilters: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
  ref: RefPoint;
  setRef: (r: RefPoint) => void;
  districts: string[];
  filtered: VenueWithDistance[];
  withDistance: (v: Venue) => VenueWithDistance;
  /** stable jersey number per venue (alphabetical, 1..n), shared by table rows and map pins */
  jersey: Map<string, number>;
}

export const CUHK: RefPoint = { lat: 22.4196, lng: 114.2068, label: 'CUHK' };
const DEFAULT_FILTERS: Filters = { keyword: '', district: '', maxKm: null, sortKey: 'name', sortDir: 'asc' };
const KEY = 'courtside-filters';

function loadFilters(): Filters {
  try {
    return { ...DEFAULT_FILTERS, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULT_FILTERS;
  }
}

const DataContext = createContext<DataState | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFiltersState] = useState<Filters>(loadFilters);
  const [ref, setRef] = useState<RefPoint>(CUHK);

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
    }
  }, [user, reload]);

  const setFavourite = useCallback(async (id: string, fav: boolean) => {
    await (fav ? api.addFavourite(id) : api.removeFavourite(id));
    setVenues((vs) => vs.map((v) => (v.id === id ? { ...v, isFavourite: fav } : v)));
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
    };
    return list.sort((a, b) => cmp[filters.sortKey](a, b) * dir);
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
      filters,
      setFilters,
      resetFilters,
      ref,
      setRef,
      districts,
      filtered,
      withDistance,
      jersey,
    }),
    [venues, meta, loading, error, reload, reloadMeta, setFavourite, filters, setFilters, resetFilters, ref, districts, filtered, withDistance, jersey]
  );
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataState {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData outside DataProvider');
  return ctx;
}
