/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Formatting helpers and the haversine distance formula.
 */
import type { EventItem } from '../types';

/** Great-circle distance in km between two WGS84 points. */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const formatKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-HK', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** A timestamp as a local date, e.g. "9 Dec 2026". */
export function formatDay(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-HK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDate(ymd: string): string {
  if (!ymd) return '';
  const d = new Date(`${ymd}T00:00:00`);
  if (Number.isNaN(d.getTime())) return ymd;
  return d.toLocaleDateString('en-HK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return formatDateTime(iso);
}

/** Today as YYYY-MM-DD in Hong Kong time (the programme dates are HK dates). */
export const hkToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(new Date());

/** True when the programme's last day (end date, else start date) is before today. Same rule as the server. */
export function hasEnded(e: Pick<EventItem, 'startDate' | 'endDate'>): boolean {
  const last = e.endDate || e.startDate;
  return !!last && last < hkToday();
}

export function eventDates(e: EventItem): string {
  if (e.startDate && e.endDate && e.endDate !== e.startDate) return `${formatDate(e.startDate)} – ${formatDate(e.endDate)}`;
  return formatDate(e.startDate) || 'Date to be confirmed';
}

export function eventTimes(e: EventItem): string {
  if (e.startTime && e.endTime) return `${e.startTime}–${e.endTime}`;
  return e.startTime || '';
}

/** LCSD writes a maximum age of 199 (or similar) for "no upper limit". */
export const NO_AGE_LIMIT = 120;

export function eventAge(e: EventItem): string {
  const max = e.maxAge !== null && e.maxAge < NO_AGE_LIMIT ? e.maxAge : null;
  if (e.minAge !== null && max !== null) return e.minAge === max ? `Age ${e.minAge}` : `Age ${e.minAge}–${max}`;
  if (e.minAge !== null) return e.minAge > 0 ? `Age ${e.minAge}+` : 'All ages';
  if (max !== null) return `Up to age ${max}`;
  return '';
}

export const eventFee = (e: EventItem) => (e.fee === null ? '' : e.fee === 0 ? 'Free' : `HK$${e.fee}`);

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

export function plural(n: number, word: string, pluralWord = `${word}s`) {
  return `${n} ${n === 1 ? word : pluralWord}`;
}

/** LCSD district names arrive in capitals ("CENTRAL AND WESTERN"); show them as "Central and Western". */
export function districtName(d: string) {
  return d
    .toLowerCase()
    .replace(/\b([a-z])([a-z]*)/g, (w, a: string, rest: string) => (w === 'and' || w === 'of' ? w : a.toUpperCase() + rest));
}
