/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Typed wrapper around fetch() for every API endpoint. The session cookie is httpOnly,
 * so the browser sends it automatically and scripts never touch it.
 */
import type { AdminStats, AdminUser, Attendee, Booking, CommentItem, EventItem, FeedbackItem, FeedbackStatus, Impact, Meta, Notice, User, Venue, VenueRating, Weather } from './types';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is it running?');
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    // session expired while using the app -> tell the AuthProvider
    if (res.status === 401 && !url.startsWith('/api/auth/')) window.dispatchEvent(new Event('auth:expired'));
    throw new ApiError(res.status, (data && data.error) || `Request failed (${res.status})`);
  }
  return data as T;
}

const get = <T>(url: string) => request<T>('GET', url);
const post = <T>(url: string, body: unknown = {}) => request<T>('POST', url, body);
const put = <T>(url: string, body: unknown = {}) => request<T>('PUT', url, body);
const del = <T>(url: string) => request<T>('DELETE', url);

export type EventInput = Record<string, string | boolean | null>;
export interface BookingInput {
  fullName: string;
  phone: string;
  people: number;
}
export type VenueInput = Pick<Venue, 'name' | 'district' | 'latitude' | 'longitude' | 'address' | 'phone'>;

export const api = {
  me: () => get<{ user: User | null }>('/api/auth/me'),
  login: (username: string, password: string, role: 'user' | 'admin') =>
    post<{ user: User }>('/api/auth/login', { username, password, role }),
  logout: () => post<{ ok: true }>('/api/auth/logout'),

  meta: () => get<Meta>('/api/meta'),
  locations: () => get<{ locations: Venue[] }>('/api/locations'),
  location: (id: string) => get<{ location: Venue; events: EventItem[] }>(`/api/locations/${id}`),
  weather: (id: string) => get<{ weather: Weather }>(`/api/locations/${id}/weather`),
  comments: (id: string) => get<{ comments: CommentItem[] }>(`/api/locations/${id}/comments`),
  addComment: (id: string, text: string, rating: number) =>
    post<{ comment: CommentItem; venue: VenueRating }>(`/api/locations/${id}/comments`, { text, rating }),
  editComment: (id: string, text: string, rating: number) => put<{ comment: CommentItem; venue: VenueRating }>(`/api/comments/${id}`, { text, rating }),
  deleteComment: (id: string) => del<{ ok: true; venue: VenueRating }>(`/api/comments/${id}`),

  favourites: () => get<{ locations: Venue[] }>('/api/favourites'),
  addFavourite: (id: string) => put<{ isFavourite: boolean }>(`/api/favourites/${id}`),
  removeFavourite: (id: string) => del<{ isFavourite: boolean }>(`/api/favourites/${id}`),

  events: () => get<{ events: EventItem[] }>('/api/events'),
  randomEvent: () => get<{ event: EventItem }>('/api/events/random'),
  toggleLike: (id: string) => post<{ liked: boolean; likeCount: number }>(`/api/events/${id}/like`),
  book: (id: string, b: BookingInput) => post<{ event: EventItem }>(`/api/events/${id}/booking`, b),
  cancelBooking: (id: string) => del<{ event: EventItem }>(`/api/events/${id}/booking`),
  bookings: () => get<{ bookings: Booking[]; notices: Notice[] }>('/api/bookings'),
  dismissNotice: (id: string) => del<{ ok: true }>(`/api/notices/${id}`),

  myFeedback: () => get<{ feedback: FeedbackItem[] }>('/api/feedback'),
  sendFeedback: (topic: string, message: string, locationId?: string | null) =>
    post<{ feedback: FeedbackItem }>('/api/feedback', { topic, message, locationId: locationId || undefined }),

  admin: {
    events: () => get<{ events: EventItem[] }>('/api/admin/events'),
    createEvent: (e: EventInput) => post<{ event: EventItem }>('/api/admin/events', e),
    updateEvent: (id: string, e: EventInput) => put<{ event: EventItem }>(`/api/admin/events/${id}`, e),
    deleteEvent: (id: string) => del<{ ok: true }>(`/api/admin/events/${id}`),
    attendees: (id: string) => get<{ bookings: Attendee[] }>(`/api/admin/events/${id}/bookings`),
    users: () => get<{ users: AdminUser[] }>('/api/admin/users'),
    createUser: (username: string, password: string) => post<{ user: AdminUser }>('/api/admin/users', { username, password }),
    updateUser: (id: string, username: string, password: string) =>
      put<{ user: AdminUser }>(`/api/admin/users/${id}`, { username, password }),
    deleteUser: (id: string) => del<{ ok: true }>(`/api/admin/users/${id}`),
    createLocation: (v: VenueInput) => post<{ location: Venue }>('/api/admin/locations', v),
    updateLocation: (id: string, v: VenueInput) => put<{ location: Venue }>(`/api/admin/locations/${id}`, v),
    deleteLocation: (id: string) => del<{ ok: true; deletedEvents: number }>(`/api/admin/locations/${id}`),
    locationImpact: (id: string) => get<Impact>(`/api/admin/locations/${id}/impact`),
    feedback: () => get<{ feedback: FeedbackItem[] }>('/api/admin/feedback'),
    feedbackCount: () => get<{ new: number }>('/api/admin/feedback/count'),
    updateFeedback: (id: string, patch: { status?: FeedbackStatus; reply?: string }) => put<{ feedback: FeedbackItem }>(`/api/admin/feedback/${id}`, patch),
    stats: () => get<AdminStats>('/api/admin/stats'),
  },
};
