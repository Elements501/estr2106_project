/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * User actions (all require a logged-in user or admin):
 *   GET  /api/meta                         last-updated time of the stored dataset
 *   GET  /api/locations                    all locations with event counts
 *   GET  /api/locations/:id                one location + its events
 *   GET  /api/locations/:id/comments       comments (visible to all users)
 *   POST /api/locations/:id/comments       add a comment
 *   DELETE /api/comments/:id               delete own comment (admins: any)
 *   GET/PUT/DELETE /api/favourites[/:id]   favourite locations
 *   GET  /api/events                       all events (extra: events browser)
 *   GET  /api/events/random                random event (extra: "Feeling lucky")
 *   POST /api/events/:id/like              toggle like (extra: likes)
 *   POST/DELETE /api/events/:id/booking    book / cancel (extra: booking)
 *   GET  /api/bookings                     my bookings
 */
const express = require('express');
const { Location, Event, User, Comment, Booking, Meta } = require('../models');
const { wrap, HttpError, assertId, str } = require('../utils/http');
const { requireAuth } = require('../middleware/auth');
const {
  eventCountsByVenue,
  serializeLocation,
  bookingInfo,
  serializeEvent,
  capacityOf,
} = require('../utils/serialize');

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
    const [locations, counts] = await Promise.all([Location.find().sort({ name: 1 }).lean(), eventCountsByVenue()]);
    const favs = favSet(req);
    res.json({ locations: locations.map((l) => serializeLocation(l, counts, favs)) });
  })
);

router.get(
  '/locations/:id',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Location');
    const loc = await Location.findById(req.params.id).lean();
    if (!loc) throw new HttpError(404, 'Location not found.');
    const events = await Event.find({ venue: loc._id }).sort({ startDate: 1, startTime: 1, title: 1 }).lean();
    const info = await bookingInfo(
      events.map((e) => e._id),
      req.user._id
    );
    const counts = new Map([[String(loc._id), events.length]]);
    res.json({
      location: serializeLocation(loc, counts, favSet(req)),
      events: events.map((e) => serializeEvent(e, req.user._id, info, loc)),
    });
  })
);

/* ----------------------------- comments ----------------------------- */
const serializeComment = (c, req) => ({
  id: String(c._id),
  username: c.username,
  text: c.text,
  createdAt: c.createdAt,
  canDelete: String(c.user) === String(req.user._id) || req.user.role === 'admin',
});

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
    const text = str(req.body.text, 'Comment', { required: true, max: 1000 });
    if (!(await Location.exists({ _id: req.params.id }))) throw new HttpError(404, 'Location not found.');
    const c = await Comment.create({
      location: req.params.id,
      user: req.user._id,
      username: req.user.username,
      text,
    });
    res.status(201).json({ comment: serializeComment(c.toObject(), req) });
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
    res.json({ ok: true });
  })
);

/* ----------------------------- favourites ----------------------------- */
router.get(
  '/favourites',
  wrap(async (req, res) => {
    const user = await User.findById(req.user._id).select('favourites').lean();
    const ids = (user && user.favourites) || [];
    const [locations, counts] = await Promise.all([Location.find({ _id: { $in: ids } }).lean(), eventCountsByVenue()]);
    const favs = new Set(ids.map(String));
    // keep the order in which the user added them
    const byId = new Map(locations.map((l) => [String(l._id), l]));
    const ordered = ids.map((id) => byId.get(String(id))).filter(Boolean);
    res.json({ locations: ordered.map((l) => serializeLocation(l, counts, favs)) });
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
    const info = await bookingInfo([ev._id], req.user._id);
    res.json({ event: serializeEvent(ev, req.user._id, info, venue || ev.venue) });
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
    res.json({ liked: !liked, likeCount: updated.likes.length });
  })
);

router.post(
  '/events/:id/booking',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    const ev = await Event.findById(req.params.id).lean();
    if (!ev) throw new HttpError(404, 'Event not found.');
    if (await Booking.exists({ event: ev._id, user: req.user._id })) throw new HttpError(409, 'You already booked this event.');
    const capacity = capacityOf(ev);
    const count = await Booking.countDocuments({ event: ev._id });
    if (capacity !== null && count >= capacity) throw new HttpError(409, 'Sorry, this event is fully booked.');
    try {
      await Booking.create({ event: ev._id, user: req.user._id });
    } catch (err) {
      if (err && err.code === 11000) throw new HttpError(409, 'You already booked this event.');
      throw err;
    }
    res.status(201).json({ booked: true, bookingCount: count + 1, capacity });
  })
);

router.delete(
  '/events/:id/booking',
  wrap(async (req, res) => {
    assertId(req.params.id, 'Event');
    await Booking.deleteOne({ event: req.params.id, user: req.user._id });
    const count = await Booking.countDocuments({ event: req.params.id });
    res.json({ booked: false, bookingCount: count });
  })
);

router.get(
  '/bookings',
  wrap(async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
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
          event: serializeEvent(byId.get(String(b.event)), req.user._id, info),
        })),
    });
  })
);

module.exports = router;
