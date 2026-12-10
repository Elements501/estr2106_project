/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Converts database documents into the JSON shapes the client expects.
 * Event counts, like counts, booking counts and ratings are always computed from the
 * database at request time, so they stay correct after any admin CRUD action.
 */
const { Event, Booking, Comment } = require('../models');

/** Map<locationId, number of events> */
async function eventCountsByVenue() {
  const rows = await Event.aggregate([{ $group: { _id: '$venue', n: { $sum: 1 } } }]);
  return new Map(rows.map((r) => [String(r._id), r.n]));
}

/** Map<locationId, { avg, count }> over the comments that carry a star rating. */
async function ratingsByVenue(locationIds) {
  const match = { rating: { $gte: 1 } };
  if (locationIds) match.location = { $in: locationIds };
  const rows = await Comment.aggregate([{ $match: match }, { $group: { _id: '$location', avg: { $avg: '$rating' }, n: { $sum: 1 } } }]);
  return new Map(rows.map((r) => [String(r._id), { avg: Math.round(r.avg * 10) / 10, count: r.n }]));
}

function serializeLocation(loc, counts, favouriteIds = new Set(), ratings = new Map()) {
  const id = String(loc._id);
  const r = ratings.get(id);
  return {
    id,
    name: loc.name,
    district: loc.district,
    latitude: loc.latitude,
    longitude: loc.longitude,
    address: loc.address || '',
    phone: loc.phone || '',
    eventCount: counts.get(id) || 0,
    isFavourite: favouriteIds.has(id),
    rating: r ? r.avg : null,
    ratingCount: r ? r.count : 0,
  };
}

/**
 * Booking info for a list of events, relative to one user:
 * places taken (a booking takes 1-3 places), number of bookings, and the user's own booking.
 */
async function bookingInfo(eventIds, userId) {
  const [totals, mine] = await Promise.all([
    Booking.aggregate([
      { $match: { event: { $in: eventIds } } },
      { $group: { _id: '$event', places: { $sum: { $ifNull: ['$people', 1] } }, n: { $sum: 1 } } },
    ]),
    userId ? Booking.find({ event: { $in: eventIds }, user: userId }).select('event people fullName phone').lean() : [],
  ]);
  return {
    places: new Map(totals.map((r) => [String(r._id), r.places])),
    bookings: new Map(totals.map((r) => [String(r._id), r.n])),
    mine: new Map(mine.map((b) => [String(b.event), b])),
  };
}

/**
 * Places available to in-app bookings: the programme's total quota (QUOTA), else the
 * places left (PLACES_LEFT), else unlimited. In-app bookings are separate from LCSD
 * enrolment, so the total quota is the fairer limit.
 */
function capacityOf(ev) {
  if (typeof ev.quota === 'number' && ev.quota > 0) return ev.quota;
  if (typeof ev.placesLeft === 'number') return ev.placesLeft;
  return null;
}

/** A date as YYYY-MM-DD in Hong Kong time (the programme dates in the data are HK dates). */
const hkYmd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(d);

/** True when the programme's last day (end date, else start date) is before today in Hong Kong. */
function hasEnded(ev, now = new Date()) {
  const last = ev.endDate || ev.startDate;
  return !!last && last < hkYmd(now);
}

/**
 * Whether the event takes in-app bookings right now:
 *   'off'       the admin turned bookings off
 *   'closed'    the programme has ended, or the booking closing time has passed
 *   'not-open'  booking opens later
 *   'full'      no places left
 *   'open'      bookable
 */
function bookingState(ev, placesTaken, now = new Date()) {
  if (ev.bookingEnabled === false) return 'off';
  if (hasEnded(ev, now)) return 'closed';
  if (ev.bookingOpens && new Date(ev.bookingOpens) > now) return 'not-open';
  if (ev.bookingCloses && new Date(ev.bookingCloses) <= now) return 'closed';
  const cap = capacityOf(ev);
  if (cap !== null && placesTaken >= cap) return 'full';
  return 'open';
}

const iso = (d) => (d ? new Date(d).toISOString() : null);

function serializeEvent(ev, userId, info, venueOverride) {
  const id = String(ev._id);
  const likes = (ev.likes || []).map(String);
  const venue = venueOverride || ev.venue;
  const placesTaken = info ? info.places.get(id) || 0 : 0;
  const mine = info ? info.mine.get(id) : null;
  return {
    id,
    activityNo: ev.activityNo || '',
    title: ev.title,
    venueId: venue && venue._id ? String(venue._id) : String(venue),
    venueName: venue && venue.name ? venue.name : '',
    district: venue && venue.district ? venue.district : '',
    activityType: ev.activityType || '',
    startDate: ev.startDate || '',
    endDate: ev.endDate || '',
    days: ev.days || '',
    startTime: ev.startTime || '',
    endTime: ev.endTime || '',
    description: ev.description || '',
    descriptionGenerated: !!ev.descriptionGenerated,
    presenter: ev.presenter || '',
    targetGroup: ev.targetGroup || '',
    minAge: ev.minAge ?? null,
    maxAge: ev.maxAge ?? null,
    fee: ev.fee ?? null,
    quota: ev.quota ?? null,
    placesLeft: ev.placesLeft ?? null,
    enrolMethod: ev.enrolMethod || '',
    url: ev.url || '',
    likeCount: likes.length,
    liked: userId ? likes.includes(String(userId)) : false,
    // places taken by in-app bookings (each booking takes 1-3 places)
    bookingCount: placesTaken,
    bookingsMade: info ? info.bookings.get(id) || 0 : 0,
    booked: !!mine,
    myBooking: mine ? { people: mine.people || 1, fullName: mine.fullName || '', phone: mine.phone || '' } : null,
    capacity: capacityOf(ev),
    bookingEnabled: ev.bookingEnabled !== false,
    bookingOpens: iso(ev.bookingOpens),
    bookingCloses: iso(ev.bookingCloses),
    bookingState: bookingState(ev, placesTaken),
  };
}

/** Feedback a user sent to the admin. */
const serializeFeedback = (f) => ({
  id: String(f._id),
  username: f.username,
  topic: f.topic,
  message: f.message,
  locationId: f.location ? String(f.location) : null,
  venueName: f.venueName || '',
  status: f.status,
  reply: f.reply || '',
  repliedAt: f.repliedAt || null,
  createdAt: f.createdAt,
});

module.exports = { serializeFeedback, eventCountsByVenue, ratingsByVenue, serializeLocation, bookingInfo, serializeEvent, capacityOf, bookingState };
