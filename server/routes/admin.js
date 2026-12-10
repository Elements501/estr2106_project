/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Admin actions (admin role required):
 *   /api/admin/events               CRUD stored event details (+ booking settings)
 *   /api/admin/events/:id/bookings  attendee list of one event
 *   /api/admin/users                CRUD user data (username + password)
 *   /api/admin/locations            CRUD location data
 *   /api/admin/locations/:id/impact what deleting a location would also remove
 *   /api/admin/feedback             feedback inbox: list, mark read / resolved, reply
 *   /api/admin/stats                overview numbers
 * Every successful write to events, users or locations updates the "last updated" time.
 * When an event or a venue is deleted, users who had booked it get a notice on My bookings.
 */
const express = require('express');
const { Location, Event, User, Comment, Booking, Feedback, Notice, Meta, touchMeta } = require('../models');
const { wrap, HttpError, assertId, str, num, dateTime, date, time, username, password } = require('../utils/http');
const { requireAdmin } = require('../middleware/auth');
const { hashPassword } = require('../utils/security');
const {
  eventCountsByVenue,
  ratingsByVenue,
  serializeLocation,
  bookingInfo,
  serializeEvent,
  serializeFeedback,
  bookingState,
} = require('../utils/serialize');
const config = require('../config');

const router = express.Router();
router.use(requireAdmin);

/* -------------------------------- events -------------------------------- */
async function readEventBody(body) {
  const venueId = str(body.venueId, 'Venue', { required: true, max: 30 });
  assertId(venueId, 'Venue');
  if (!(await Location.exists({ _id: venueId }))) throw new HttpError(400, 'Selected venue does not exist.');
  const data = {
    title: str(body.title, 'Title', { required: true, max: 300 }),
    venue: venueId,
    activityType: str(body.activityType, 'Activity type', { max: 100 }),
    startDate: date(body.startDate, 'Start date', { required: true }),
    endDate: date(body.endDate, 'End date'),
    days: str(body.days, 'Days', { max: 100 }),
    startTime: time(body.startTime, 'Start time'),
    endTime: time(body.endTime, 'End time'),
    description: str(body.description, 'Description', { max: 3000 }),
    presenter: str(body.presenter, 'Presenter', { max: 200 }) || config.presenter,
    targetGroup: str(body.targetGroup, 'Target group', { max: 200 }),
    minAge: num(body.minAge, 'Minimum age', { min: 0, max: 120 }),
    // LCSD writes 199 for "no upper age limit", so it is allowed here
    maxAge: num(body.maxAge, 'Maximum age', { min: 0, max: 199 }),
    fee: num(body.fee, 'Fee', { min: 0, max: 100000 }),
    quota: num(body.quota, 'Quota', { min: 0, max: 100000 }),
    placesLeft: num(body.placesLeft, 'Places left', { min: 0, max: 100000 }),
    enrolMethod: str(body.enrolMethod, 'Enrolment method', { max: 30 }),
    url: str(body.url, 'URL', { max: 500 }),
    bookingEnabled: body.bookingEnabled === undefined ? true : body.bookingEnabled === true || body.bookingEnabled === 'true',
    bookingOpens: dateTime(body.bookingOpens, 'Booking opens'),
    bookingCloses: dateTime(body.bookingCloses, 'Booking closes'),
  };
  if (data.bookingOpens && data.bookingCloses && data.bookingCloses <= data.bookingOpens) {
    throw new HttpError(400, 'Booking must close after it opens.');
  }
  if (data.endDate && data.endDate < data.startDate) throw new HttpError(400, 'End date cannot be before start date.');
  if (data.minAge !== null && data.maxAge !== null && data.maxAge < data.minAge) {
    throw new HttpError(400, 'Maximum age cannot be below minimum age.');
  }
  if (data.url && !/^https?:\/\//i.test(data.url)) throw new HttpError(400, 'URL must start with http:// or https://');
  // an admin-written description is not "generated"
  data.descriptionGenerated = false;
  return data;
}

/** Tell every user who booked one of these events that their booking was cancelled. */
async function noticeCancelledBookings(events, reason) {
  const ids = events.map((e) => e._id);
  if (!ids.length) return;
  const bookings = await Booking.find({ event: { $in: ids } }).select('event user').lean();
  if (!bookings.length) return;
  const venueIds = [...new Set(events.map((e) => String(e.venue)))];
  const venues = new Map((await Location.find({ _id: { $in: venueIds } }).select('name').lean()).map((v) => [String(v._id), v.name]));
  const byId = new Map(events.map((e) => [String(e._id), e]));
  await Notice.insertMany(
    bookings.map((b) => {
      const e = byId.get(String(b.event));
      const when = e.startDate ? ` on ${e.startDate}${e.startTime ? ` ${e.startTime}` : ''}` : '';
      const where = venues.get(String(e.venue));
      return { user: b.user, text: `Your booking for "${e.title}"${when}${where ? ` at ${where}` : ''} was cancelled because ${reason}.` };
    })
  );
}

async function eventResponse(id, userId) {
  const ev = await Event.findById(id).populate('venue', 'name district').lean();
  const info = await bookingInfo([ev._id], userId);
  return serializeEvent(ev, userId, info);
}

router.get(
  '/events',
  wrap(async (req, res) => {
    const events = await Event.find().populate('venue', 'name district').sort({ startDate: 1, title: 1 }).lean();
    const info = await bookingInfo(
      events.map((e) => e._id),
      req.user._id
    );
    res.json({ events: events.filter((e) => e.venue).map((e) => serializeEvent(e, req.user._id, info)) });
  })
);

router.post(
  '/events',
  wrap(async (req, res) => {
    const data = await readEventBody(req.body);
    const ev = await Event.create(data);
    await touchMeta(`Event "${ev.title}" created`);
    res.status(201).json({ event: await eventResponse(ev._id, req.user._id) });
  })
);

router.put(
  '/events/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    const data = await readEventBody(req.body);
    const ev = await Event.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!ev) throw new HttpError(404, 'Event not found.');
    await touchMeta(`Event "${ev.title}" updated`);
    res.json({ event: await eventResponse(ev._id, req.user._id) });
  })
);

router.delete(
  '/events/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    const ev = await Event.findById(req.params.id).lean();
    if (!ev) throw new HttpError(404, 'Event not found.');
    await noticeCancelledBookings([ev], 'the admin removed the programme');
    await Event.deleteOne({ _id: ev._id });
    await Booking.deleteMany({ event: ev._id });
    await touchMeta(`Event "${ev.title}" deleted`);
    res.json({ ok: true });
  })
);

router.get(
  '/events/:id/bookings',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    if (!(await Event.exists({ _id: req.params.id }))) throw new HttpError(404, 'Event not found.');
    const list = await Booking.find({ event: req.params.id }).populate('user', 'username').sort({ createdAt: 1 }).lean();
    res.json({
      bookings: list.map((b) => ({
        id: String(b._id),
        username: b.user ? b.user.username : '(deleted user)',
        fullName: b.fullName || '',
        phone: b.phone || '',
        people: b.people || 1,
        bookedAt: b.createdAt,
      })),
    });
  })
);

/* -------------------------------- users -------------------------------- */
const serializeUser = (u, counts = {}) => ({
  id: String(u._id),
  username: u.username,
  role: u.role,
  createdAt: u.createdAt,
  favouriteCount: (u.favourites || []).length,
  commentCount: (counts.comments && counts.comments.get(String(u._id))) || 0,
  bookingCount: (counts.bookings && counts.bookings.get(String(u._id))) || 0,
});

async function userCounts() {
  const group = (Model) => Model.aggregate([{ $group: { _id: '$user', n: { $sum: 1 } } }]).then((rows) => new Map(rows.map((r) => [String(r._id), r.n])));
  const [comments, bookings] = await Promise.all([group(Comment), group(Booking)]);
  return { comments, bookings };
}

router.get(
  '/users',
  wrap(async (req, res) => {
    const [users, counts] = await Promise.all([User.find().select('-passwordHash').sort({ role: 1, username: 1 }).lean(), userCounts()]);
    res.json({ users: users.map((u) => serializeUser(u, counts)) });
  })
);

router.post(
  '/users',
  wrap(async (req, res) => {
    const name = username(req.body.username);
    const pw = password(req.body.password);
    if (await User.exists({ username: name })) throw new HttpError(409, 'That username is already taken.');
    const u = await User.create({ username: name, passwordHash: await hashPassword(pw), role: 'user' });
    await touchMeta(`User "${name}" created`);
    res.status(201).json({ user: serializeUser(u.toObject()) });
  })
);

router.put(
  '/users/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'User');
    const u = await User.findById(req.params.id);
    if (!u) throw new HttpError(404, 'User not found.');
    const name = username(req.body.username);
    if (name !== u.username && (await User.exists({ username: name }))) {
      throw new HttpError(409, 'That username is already taken.');
    }
    // the password is optional on update: blank = keep the current password
    if (req.body.password) u.passwordHash = await hashPassword(password(req.body.password));
    if (name !== u.username) {
      u.username = name;
      await Promise.all([
        Comment.updateMany({ user: u._id }, { $set: { username: name } }),
        Feedback.updateMany({ user: u._id }, { $set: { username: name } }),
      ]);
    }
    await u.save();
    await touchMeta(`User "${name}" updated`);
    res.json({ user: serializeUser(u.toObject(), await userCounts()) });
  })
);

router.delete(
  '/users/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'User');
    if (String(req.params.id) === String(req.user._id)) throw new HttpError(400, 'You cannot delete your own account.');
    const u = await User.findByIdAndDelete(req.params.id);
    if (!u) throw new HttpError(404, 'User not found.');
    await Promise.all([
      Comment.deleteMany({ user: u._id }),
      Booking.deleteMany({ user: u._id }),
      Event.updateMany({}, { $pull: { likes: u._id } }),
      Feedback.deleteMany({ user: u._id }),
      Notice.deleteMany({ user: u._id }),
    ]);
    await touchMeta(`User "${u.username}" deleted`);
    res.json({ ok: true });
  })
);

/* ------------------------------ locations ------------------------------ */
router.get(
  '/locations/:id/impact',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    if (!(await Location.exists({ _id: req.params.id }))) throw new HttpError(404, 'Location not found.');
    const events = await Event.find({ venue: req.params.id }).select('_id').lean();
    const [bookings, comments, favourites] = await Promise.all([
      Booking.countDocuments({ event: { $in: events.map((e) => e._id) } }),
      Comment.countDocuments({ location: req.params.id }),
      User.countDocuments({ favourites: req.params.id }),
    ]);
    res.json({ events: events.length, bookings, comments, favourites });
  })
);

function readLocationBody(body) {
  return {
    name: str(body.name, 'Name', { required: true, max: 200 }),
    district: str(body.district, 'District', { required: true, max: 100 }),
    latitude: num(body.latitude, 'Latitude', { required: true, min: 22.1, max: 22.6 }),
    longitude: num(body.longitude, 'Longitude', { required: true, min: 113.8, max: 114.5 }),
    address: str(body.address, 'Address', { max: 300 }),
    phone: str(body.phone, 'Phone', { max: 50 }),
  };
}

router.post(
  '/locations',
  wrap(async (req, res) => {
    const data = readLocationBody(req.body);
    if (await Location.exists({ name: data.name })) throw new HttpError(409, 'A location with this name already exists.');
    const loc = await Location.create(data);
    await touchMeta(`Location "${loc.name}" created`);
    res.status(201).json({ location: serializeLocation(loc.toObject(), await eventCountsByVenue()) });
  })
);

router.put(
  '/locations/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const data = readLocationBody(req.body);
    if (await Location.exists({ name: data.name, _id: { $ne: req.params.id } })) {
      throw new HttpError(409, 'A location with this name already exists.');
    }
    const loc = await Location.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).lean();
    if (!loc) throw new HttpError(404, 'Location not found.');
    await touchMeta(`Location "${loc.name}" updated`);
    res.json({ location: serializeLocation(loc, await eventCountsByVenue()) });
  })
);

router.delete(
  '/locations/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const loc = await Location.findById(req.params.id).lean();
    if (!loc) throw new HttpError(404, 'Location not found.');
    const events = await Event.find({ venue: loc._id }).select('_id title venue startDate startTime').lean();
    await noticeCancelledBookings(events, 'the admin removed the venue');
    await Location.deleteOne({ _id: loc._id });
    await Promise.all([
      Feedback.updateMany({ location: loc._id }, { $set: { location: null } }),
      Event.deleteMany({ venue: loc._id }),
      Booking.deleteMany({ event: { $in: events.map((e) => e._id) } }),
      Comment.deleteMany({ location: loc._id }),
      User.updateMany({}, { $pull: { favourites: loc._id } }),
    ]);
    await touchMeta(`Location "${loc.name}" deleted`);
    res.json({ ok: true, deletedEvents: events.length });
  })
);

/* ------------------------------- feedback ------------------------------- */
router.get(
  '/feedback',
  wrap(async (req, res) => {
    const list = await Feedback.find().sort({ createdAt: -1 }).limit(500).lean();
    res.json({ feedback: list.map(serializeFeedback) });
  })
);

router.get(
  '/feedback/count',
  wrap(async (req, res) => {
    res.json({ new: await Feedback.countDocuments({ status: 'new' }) });
  })
);

router.put(
  '/feedback/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Feedback');
    const f = await Feedback.findById(req.params.id);
    if (!f) throw new HttpError(404, 'Feedback not found.');
    if (req.body.status !== undefined) {
      if (!['new', 'read', 'resolved'].includes(req.body.status)) throw new HttpError(400, 'Status must be new, read or resolved.');
      f.status = req.body.status;
    }
    if (req.body.reply !== undefined) {
      const reply = str(req.body.reply, 'Reply', { max: 2000 });
      if (reply !== f.reply) {
        f.reply = reply;
        f.repliedAt = reply ? new Date() : null;
      }
    }
    await f.save();
    res.json({ feedback: serializeFeedback(f.toObject()) });
  })
);

/* -------------------------------- stats -------------------------------- */
router.get(
  '/stats',
  wrap(async (req, res) => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const [bookingsWeek, commentsWeek, users, events, byVenue, favRows, ratings, newFeedback, meta, locations] = await Promise.all([
      Booking.countDocuments({ createdAt: { $gte: weekAgo } }),
      Comment.countDocuments({ createdAt: { $gte: weekAgo } }),
      User.countDocuments({ role: 'user' }),
      Event.find().select('quota placesLeft bookingEnabled bookingOpens bookingCloses startDate endDate').lean(),
      Booking.aggregate([
        { $match: { createdAt: { $gte: weekAgo } } },
        { $lookup: { from: 'events', localField: 'event', foreignField: '_id', as: 'ev' } },
        { $unwind: '$ev' },
        { $group: { _id: '$ev.venue', n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 6 },
      ]),
      User.aggregate([{ $unwind: '$favourites' }, { $group: { _id: '$favourites', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 4 }]),
      ratingsByVenue(),
      Feedback.countDocuments({ status: 'new' }),
      Meta.findOne({ key: 'dataset' }).lean(),
      Location.find().select('name').lean(),
    ]);
    const names = new Map(locations.map((l) => [String(l._id), l.name]));
    const info = await bookingInfo(events.map((e) => e._id));
    const open = events.filter((e) => bookingState(e, info.places.get(String(e._id)) || 0) === 'open').length;
    // lowest rated: prefer venues with at least 3 ratings, so one bad review does not decide it
    const rated = [...ratings.entries()].filter(([id]) => names.has(id));
    const pool = rated.some(([, r]) => r.count >= 3) ? rated.filter(([, r]) => r.count >= 3) : rated;
    const lowest = pool.sort((a, b) => a[1].avg - b[1].avg || b[1].count - a[1].count)[0];
    res.json({
      bookingsThisWeek: bookingsWeek,
      commentsThisWeek: commentsWeek,
      users,
      programmes: events.length,
      programmesOpen: open,
      bookingsByVenue: byVenue.filter((r) => names.has(String(r._id))).map((r) => ({ id: String(r._id), name: names.get(String(r._id)), count: r.n })),
      mostFavourited: favRows.filter((r) => names.has(String(r._id))).map((r) => ({ id: String(r._id), name: names.get(String(r._id)), count: r.n })),
      lowestRated: lowest ? { id: lowest[0], name: names.get(lowest[0]), rating: lowest[1].avg, count: lowest[1].count } : null,
      newFeedback,
      importedAt: meta ? meta.importedAt || null : null,
      lastUpdated: meta ? meta.lastUpdated : null,
      lastAction: meta ? meta.lastAction : '',
    });
  })
);

module.exports = router;
