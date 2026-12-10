/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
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
  /** average star rating (1 decimal), null when nobody has rated it */
  rating: number | null;
  ratingCount: number;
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
  /** places taken by in-app bookings (a booking takes 1-3 places) */
  bookingCount: number;
  /** number of bookings (people who booked) */
  bookingsMade: number;
  booked: boolean;
  myBooking: { people: number; fullName: string; phone: string } | null;
  capacity: number | null;
  bookingEnabled: boolean;
  bookingOpens: string | null;
  bookingCloses: string | null;
  bookingState: BookingState;
}

export type BookingState = 'open' | 'off' | 'not-open' | 'closed' | 'full';

export interface CommentItem {
  id: string;
  username: string;
  text: string;
  rating: number | null;
  createdAt: string;
  editedAt: string | null;
  canEdit: boolean;
  canDelete: boolean;
}

export interface VenueRating {
  rating: number | null;
  ratingCount: number;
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
  fullName: string;
  phone: string;
  people: number;
  event: EventItem;
}

export interface Notice {
  id: string;
  text: string;
  createdAt: string;
}

export const FEEDBACK_TOPICS = ['Wrong programme details', 'Facility issue', 'Website problem', 'Something else'] as const;
export type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number];
export type FeedbackStatus = 'new' | 'read' | 'resolved';

export interface FeedbackItem {
  id: string;
  username: string;
  topic: FeedbackTopic;
  message: string;
  locationId: string | null;
  venueName: string;
  status: FeedbackStatus;
  reply: string;
  repliedAt: string | null;
  createdAt: string;
}

export interface Weather {
  station: string;
  temperature: number;
  humidity: number | null;
  condition: string;
  warnings: string[];
  updatedAt: string | null;
}

export interface Attendee {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  people: number;
  bookedAt: string;
}

export interface Impact {
  events: number;
  bookings: number;
  comments: number;
  favourites: number;
}

export interface AdminStats {
  bookingsThisWeek: number;
  commentsThisWeek: number;
  users: number;
  programmes: number;
  programmesOpen: number;
  bookingsByVenue: { id: string; name: string; count: number }[];
  mostFavourited: { id: string; name: string; count: number }[];
  lowestRated: { id: string; name: string; rating: number; count: number } | null;
  newFeedback: number;
  importedAt: string | null;
  lastUpdated: string | null;
  lastAction: string;
}

export interface AdminUser {
  id: string;
  username: string;
  role: Role;
  createdAt: string;
  favouriteCount: number;
  commentCount: number;
  bookingCount: number;
}

export interface RefPoint {
  lat: number;
  lng: number;
  label: string;
}

export type SortKey = 'name' | 'district' | 'distance' | 'events' | 'rating';

export interface Filters {
  keyword: string;
  district: string; // '' = all
  maxKm: number | null; // null = any distance
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
}
