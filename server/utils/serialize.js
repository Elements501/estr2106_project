/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Converts database documents into the JSON shapes the client expects.
 * Event counts, like counts and booking counts are always computed from the
 * database at request time, so they stay correct after any admin CRUD action.
 */
const { Event, Booking } = require('../models');

/** Map<locationId, number of events> */
async function eventCountsByVenue() {
  const rows = await Event.aggregate([{ $group: { _id: '$venue', n: { $sum: 1 } } }]);
  return new Map(rows.map((r) => [String(r._id), r.n]));
}

function serializeLocation(loc, counts, favouriteIds = new Set()) {
  const id = String(loc._id);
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
  };
}

/** Booking info for a list of events, relative to one user. */
async function bookingInfo(eventIds, userId) {
  const [counts, mine] = await Promise.all([
    Booking.aggregate([{ $match: { event: { $in: eventIds } } }, { $group: { _id: '$event', n: { $sum: 1 } } }]),
    userId ? Booking.find({ event: { $in: eventIds }, user: userId }).select('event').lean() : [],
  ]);
  return {
    counts: new Map(counts.map((r) => [String(r._id), r.n])),
    mine: new Set(mine.map((b) => String(b.event))),
  };
}

/**
 * Capacity used by the in-app booking feature: the programme's total quota (QUOTA),
 * else the places left (PLACES_LEFT), else unlimited. In-app bookings are separate from
 * LCSD enrolment, so the total quota is the fairer limit.
 */
function capacityOf(ev) {
  if (typeof ev.quota === 'number' && ev.quota > 0) return ev.quota;
  if (typeof ev.placesLeft === 'number') return ev.placesLeft;
  return null;
}

function serializeEvent(ev, userId, info, venueOverride) {
  const id = String(ev._id);
  const likes = (ev.likes || []).map(String);
  const venue = venueOverride || ev.venue;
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
    bookingCount: info ? info.counts.get(id) || 0 : 0,
    booked: info ? info.mine.has(id) : false,
    capacity: capacityOf(ev),
  };
}

module.exports = { eventCountsByVenue, serializeLocation, bookingInfo, serializeEvent, capacityOf };
