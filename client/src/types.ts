/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Shared TypeScript types mirroring the JSON returned by the API.
 */
export type Role = 'user' | 'admin';

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface Venue {
  id: string;
  name: string;
  district: string;
  latitude: number;
  longitude: number;
  address: string;
  phone: string;
  eventCount: number;
  isFavourite: boolean;
}

export interface EventItem {
  id: string;
  activityNo: string;
  title: string;
  venueId: string;
  venueName: string;
  district: string;
  activityType: string;
  startDate: string;
  endDate: string;
  days: string;
  startTime: string;
  endTime: string;
  description: string;
  descriptionGenerated: boolean;
  presenter: string;
  targetGroup: string;
  minAge: number | null;
  maxAge: number | null;
  fee: number | null;
  quota: number | null;
  placesLeft: number | null;
  enrolMethod: string;
  url: string;
  likeCount: number;
  liked: boolean;
  bookingCount: number;
  booked: boolean;
  capacity: number | null;
}

export interface CommentItem {
  id: string;
  username: string;
  text: string;
  createdAt: string;
  canDelete: boolean;
}

export interface Meta {
  lastUpdated: string | null;
  importedAt: string | null;
  lastAction: string;
  source: string;
}

export interface Booking {
  id: string;
  bookedAt: string;
  event: EventItem;
}

export interface AdminUser {
  id: string;
  username: string;
  role: Role;
  createdAt: string;
  favouriteCount: number;
}

export interface RefPoint {
  lat: number;
  lng: number;
  label: string;
}

export type SortKey = 'name' | 'district' | 'distance' | 'events';

export interface Filters {
  keyword: string;
  district: string; // '' = all
  maxKm: number | null; // null = any distance
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
}
