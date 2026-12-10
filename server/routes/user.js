/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * User actions (all require a logged-in user or admin):
 *   GET  /api/meta                         last-updated time of the stored dataset
 *   GET  /api/locations                    all locations with event counts and ratings
 *   GET  /api/locations/:id                one location + its events
 *   GET  /api/locations/:id/weather        current weather near the venue (extra: HKO data)
 *   GET  /api/locations/:id/comments       comments with star ratings (visible to all users)
 *   POST /api/locations/:id/comments       add a comment with a 1-5 star rating
 *   PUT  /api/comments/:id                 edit own comment
 *   DELETE /api/comments/:id               delete own comment (admins: any)
 *   GET/PUT/DELETE /api/favourites[/:id]   favourite locations
 *   GET  /api/events                       all events (extra: events browser)
 *   GET  /api/events/random                random event (extra: "Feeling lucky")
 *   POST /api/events/:id/like              toggle like (extra: likes)
 *   POST/DELETE /api/events/:id/booking    book (name, phone, 1-3 people) / cancel (extra: booking)
 *   GET  /api/bookings                     my bookings + notices (e.g. cancelled by the admin)
 *   DELETE /api/notices/:id                dismiss a notice
 *   GET/POST /api/feedback                 my feedback to the admin / send feedback
 */
const express = require('express');
const { Location, Event, User, Comment, Booking, Meta, Feedback, Notice, FEEDBACK_TOPICS } = require('../models');
const { wrap, HttpError, assertId, str, int } = require('../utils/http');
const { requireAuth } = require('../middleware/auth');
const {
  eventCountsByVenue,
  ratingsByVenue,
  serializeLocation,
  bookingInfo,
  serializeEvent,
  capacityOf,
  bookingState,
  serializeFeedback,
} = require('../utils/serialize');
const { weatherNear } = require('../utils/weather');

const router = express.Router();
router.use(requireAuth);

const favSet = (req) => new Set((req.user.favourites || []).map(String));

/* ------------------------------- meta ------------------------------- */
router.get(
  '/meta',
  wrap(async (req, res) => {
    const meta = await Meta.findOne({ key: 'dataset' }).lean();
    res.json({
      lastUpdated: meta ? meta.lastUpdated : null,
      importedAt: meta ? meta.importedAt || null : null,
      lastAction: meta ? meta.lastAction : '',
      source: meta ? meta.source : '',
    });
  })
);

/* ----------------------------- locations ----------------------------- */
router.get(
  '/locations',
  wrap(async (req, res) => {
    const [locations, counts, ratings] = await Promise.all([Location.find().sort({ name: 1 }).lean(), eventCountsByVenue(), ratingsByVenue()]);
    const favs = favSet(req);
    res.json({ locations: locations.map((l) => serializeLocation(l, counts, favs, ratings)) });
  })
);

router.get(
  '/locations/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const loc = await Location.findById(req.params.id).lean();
    if (!loc) throw new HttpError(404, 'Location not found.');
    const [events, ratings] = await Promise.all([
      Event.find({ venue: loc._id }).sort({ startDate: 1, startTime: 1, title: 1 }).lean(),
      ratingsByVenue([loc._id]),
    ]);
    const info = await bookingInfo(
      events.map((e) => e._id),
      req.user._id
    );
    const counts = new Map([[String(loc._id), events.length]]);
    res.json({
      location: serializeLocation(loc, counts, favSet(req), ratings),
      events: events.map((e) => serializeEvent(e, req.user._id, info, loc)),
    });
  })
);

router.get(
  '/locations/:id/weather',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const loc = await Location.findById(req.params.id).select('latitude longitude').lean();
    if (!loc) throw new HttpError(404, 'Location not found.');
    const weather = await weatherNear(loc.latitude, loc.longitude);
    if (!weather) throw new HttpError(503, 'Weather is not available right now.');
    res.json({ weather });
  })
);

/* ----------------------------- comments ----------------------------- */
const serializeComment = (c, req) => ({
  id: String(c._id),
  username: c.username,
  text: c.text,
  rating: c.rating ?? null,
  createdAt: c.createdAt,
  // edited = changed more than a few seconds after it was posted
  editedAt: c.updatedAt && c.createdAt && new Date(c.updatedAt) - new Date(c.createdAt) > 5000 ? c.updatedAt : null,
  canEdit: String(c.user) === String(req.user._id),
  canDelete: String(c.user) === String(req.user._id) || req.user.role === 'admin',
});

const readComment = (body) => ({
  text: str(body.text, 'Comment', { required: true, max: 1000 }),
  rating: int(body.rating, 'Rating', { min: 1, max: 5, required: true }),
});

async function venueRating(locationId) {
  const r = (await ratingsByVenue([locationId])).get(String(locationId));
  return { rating: r ? r.avg : null, ratingCount: r ? r.count : 0 };
}

router.get(
  '/locations/:id/comments',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const comments = await Comment.find({ location: req.params.id }).sort({ createdAt: -1 }).limit(500).lean();
    res.json({ comments: comments.map((c) => serializeComment(c, req)) });
  })
);

router.post(
  '/locations/:id/comments',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const data = readComment(req.body);
    if (!(await Location.exists({ _id: req.params.id }))) throw new HttpError(404, 'Location not found.');
    const c = await Comment.create({ location: req.params.id, user: req.user._id, username: req.user.username, ...data });
    res.status(201).json({ comment: serializeComment(c.toObject(), req), venue: await venueRating(c.location) });
  })
);

router.put(
  '/comments/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Comment');
    const c = await Comment.findById(req.params.id);
    if (!c) throw new HttpError(404, 'Comment not found.');
    if (String(c.user) !== String(req.user._id)) throw new HttpError(403, 'You can only edit your own comments.');
    Object.assign(c, readComment(req.body));
    await c.save();
    res.json({ comment: serializeComment(c.toObject(), req), venue: await venueRating(c.location) });
  })
);

router.delete(
  '/comments/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Comment');
    const c = await Comment.findById(req.params.id).lean();
    if (!c) throw new HttpError(404, 'Comment not found.');
    if (String(c.user) !== String(req.user._id) && req.user.role !== 'admin') {
      throw new HttpError(403, 'You can only delete your own comments.');
    }
    await Comment.deleteOne({ _id: c._id });
    res.json({ ok: true, venue: await venueRating(c.location) });
  })
);

/* ----------------------------- favourites ----------------------------- */
router.get(
  '/favourites',
  wrap(async (req, res) => {
    const user = await User.findById(req.user._id).select('favourites').lean();
    const ids = (user && user.favourites) || [];
    const [locations, counts, ratings] = await Promise.all([Location.find({ _id: { $in: ids } }).lean(), eventCountsByVenue(), ratingsByVenue(ids)]);
    const favs = new Set(ids.map(String));
    // keep the order in which the user added them
    const byId = new Map(locations.map((l) => [String(l._id), l]));
    const ordered = ids.map((id) => byId.get(String(id))).filter(Boolean);
    res.json({ locations: ordered.map((l) => serializeLocation(l, counts, favs, ratings)) });
  })
);

router.put(
  '/favourites/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    if (!(await Location.exists({ _id: req.params.id }))) throw new HttpError(404, 'Location not found.');
    await User.updateOne({ _id: req.user._id }, { $addToSet: { favourites: req.params.id } });
    res.json({ isFavourite: true });
  })
);

router.delete(
  '/favourites/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    await User.updateOne({ _id: req.user._id }, { $pull: { favourites: req.params.id } });
    res.json({ isFavourite: false });
  })
);

/* ------------------------------- events ------------------------------- */
router.get(
  '/events',
  wrap(async (req, res) => {
    const events = await Event.find()
      .populate('venue', 'name district')
      .sort({ startDate: 1, startTime: 1, title: 1 })
      .lean();
    const info = await bookingInfo(
      events.map((e) => e._id),
      req.user._id
    );
    res.json({ events: events.filter((e) => e.venue).map((e) => serializeEvent(e, req.user._id, info)) });
  })
);

router.get(
  '/events/random',
  wrap(async (req, res) => {
    const [ev] = await Event.aggregate([{ $sample: { size: 1 } }]);
    if (!ev) throw new HttpError(404, 'There are no events yet.');
    const venue = await Location.findById(ev.venue).select('name district').lean();
    if (!venue) throw new HttpError(404, 'That event has no venue. Please try again.');
    const info = await bookingInfo([ev._id], req.user._id);
    res.json({ event: serializeEvent(ev, req.user._id, info, venue) });
  })
);

router.post(
  '/events/:id/like',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    const ev = await Event.findById(req.params.id).select('likes').lean();
    if (!ev) throw new HttpError(404, 'Event not found.');
    const liked = (ev.likes || []).some((u) => String(u) === String(req.user._id));
    const updated = await Event.findByIdAndUpdate(
      ev._id,
      liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
      { new: true, projection: { likes: 1 } }
    ).lean();
    if (!updated) throw new HttpError(404, 'Event not found.');
    res.json({ liked: !liked, likeCount: updated.likes.length });
  })
);

/** The event as the current user sees it now (fresh counts). */
async function eventFor(id, userId) {
  const ev = await Event.findById(id).populate('venue', 'name district').lean();
  if (!ev || !ev.venue) throw new HttpError(404, 'Event not found.');
  return serializeEvent(ev, userId, await bookingInfo([ev._id], userId));
}

const PHONE_RE = /^\+?[0-9][0-9 -]{6,18}[0-9]$/;
const CLOSED_MESSAGES = {
  off: 'This programme does not take bookings on CourtSide HK.',
  'not-open': 'Booking has not opened yet for this programme.',
  closed: 'Booking has closed for this programme.',
  full: 'Sorry, this programme is fully booked.',
};

async function placesTaken(eventId) {
  const [row] = await Booking.aggregate([{ $match: { event: eventId } }, { $group: { _id: null, n: { $sum: { $ifNull: ['$people', 1] } } } }]);
  return row ? row.n : 0;
}

router.post(
  '/events/:id/booking',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    const fullName = str(req.body.fullName, 'Full name', { required: true, min: 2, max: 100 });
    const phone = str(req.body.phone, 'Phone', { required: true, max: 30 });
    if (!PHONE_RE.test(phone)) throw new HttpError(400, 'Phone must be a phone number (digits, spaces, "-" or a leading "+").');
    const people = int(req.body.people, 'Number of people', { min: 1, max: 3, required: true });

    const ev = await Event.findById(req.params.id).lean();
    if (!ev) throw new HttpError(404, 'Event not found.');
    if (await Booking.exists({ event: ev._id, user: req.user._id })) throw new HttpError(409, 'You already booked this programme.');
    const taken = await placesTaken(ev._id);
    const state = bookingState(ev, taken);
    if (state !== 'open') throw new HttpError(409, CLOSED_MESSAGES[state]);
    const capacity = capacityOf(ev);
    if (capacity !== null && taken + people > capacity) {
      const left = capacity - taken;
      throw new HttpError(409, `Only ${left} place${left === 1 ? '' : 's'} left. Book for fewer people.`);
    }
    let created;
    try {
      created = await Booking.create({ event: ev._id, user: req.user._id, fullName, phone, people });
    } catch (err) {
      if (err && err.code === 11000) throw new HttpError(409, 'You already booked this programme.');
      throw err;
    }
    // two people booking the last places at the same moment: the later one gives way
    if (capacity !== null && (await placesTaken(ev._id)) > capacity) {
      await Booking.deleteOne({ _id: created._id });
      throw new HttpError(409, 'Sorry, those places were just taken. Please try fewer people.');
    }
    res.status(201).json({ event: await eventFor(ev._id, req.user._id) });
  })
);

router.delete(
  '/events/:id/booking',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    await Booking.deleteOne({ event: req.params.id, user: req.user._id });
    res.json({ event: await eventFor(req.params.id, req.user._id) });
  })
);

router.get(
  '/bookings',
  wrap(async (req, res) => {
    const [bookings, notices] = await Promise.all([
      Booking.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
      Notice.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);
    const events = await Event.find({ _id: { $in: bookings.map((b) => b.event) } })
      .populate('venue', 'name district')
      .lean();
    const info = await bookingInfo(
      events.map((e) => e._id),
      req.user._id
    );
    const byId = new Map(events.filter((e) => e.venue).map((e) => [String(e._id), e]));
    res.json({
      bookings: bookings
        .filter((b) => byId.has(String(b.event)))
        .map((b) => ({
          id: String(b._id),
          bookedAt: b.createdAt,
          fullName: b.fullName || '',
          phone: b.phone || '',
          people: b.people || 1,
          event: serializeEvent(byId.get(String(b.event)), req.user._id, info),
        })),
      notices: notices.map((n) => ({ id: String(n._id), text: n.text, createdAt: n.createdAt })),
    });
  })
);

router.delete(
  '/notices/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Notice');
    await Notice.deleteOne({ _id: req.params.id, user: req.user._id });
    res.json({ ok: true });
  })
);

/* ------------------------------ feedback ------------------------------ */

router.get(
  '/feedback',
  wrap(async (req, res) => {
    const list = await Feedback.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ feedback: list.map(serializeFeedback) });
  })
);

router.post(
  '/feedback',
  wrap(async (req, res) => {
    const topic = str(req.body.topic, 'Topic', { required: true, max: 60 });
    if (!FEEDBACK_TOPICS.includes(topic)) throw new HttpError(400, 'Please choose a topic from the list.');
    const message = str(req.body.message, 'Message', { required: true, max: 2000 });
    let location = null;
    let venueName = '';
    if (req.body.locationId) {
      assertId(req.body.locationId, 'Location');
      const loc = await Location.findById(req.body.locationId).select('name').lean();
      if (!loc) throw new HttpError(404, 'Location not found.');
      location = loc._id;
      venueName = loc.name;
    }
    const recent = await Feedback.countDocuments({ user: req.user._id, createdAt: { $gt: new Date(Date.now() - 3600 * 1000) } });
    if (recent >= 10) throw new HttpError(429, 'You have sent a lot of feedback in the last hour. Please try again later.');
    const f = await Feedback.create({ user: req.user._id, username: req.user.username, topic, message, location, venueName });
    res.status(201).json({ feedback: serializeFeedback(f.toObject()) });
  })
);

module.exports = router;
