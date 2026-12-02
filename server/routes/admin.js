/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Admin actions (admin role required):
 *   /api/admin/events      CRUD stored event details
 *   /api/admin/users       CRUD user data (username + password)
 *   /api/admin/locations   CRUD location data
 * Every successful write updates the "last updated" time shown to users.
 */
const express = require('express');
const { Location, Event, User, Comment, Booking, touchMeta } = require('../models');
const { wrap, HttpError, assertId, str, num, date, time, username, password } = require('../utils/http');
const { requireAdmin } = require('../middleware/auth');
const { hashPassword } = require('../utils/security');
const { eventCountsByVenue, serializeLocation, bookingInfo, serializeEvent } = require('../utils/serialize');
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
    maxAge: num(body.maxAge, 'Maximum age', { min: 0, max: 120 }),
    fee: num(body.fee, 'Fee', { min: 0, max: 100000 }),
    quota: num(body.quota, 'Quota', { min: 0, max: 100000 }),
    placesLeft: num(body.placesLeft, 'Places left', { min: 0, max: 100000 }),
    enrolMethod: str(body.enrolMethod, 'Enrolment method', { max: 30 }),
    url: str(body.url, 'URL', { max: 500 }),
  };
  if (data.endDate && data.endDate < data.startDate) throw new HttpError(400, 'End date cannot be before start date.');
  if (data.minAge !== null && data.maxAge !== null && data.maxAge < data.minAge) {
    throw new HttpError(400, 'Maximum age cannot be below minimum age.');
  }
  if (data.url && !/^https?:\/\//i.test(data.url)) throw new HttpError(400, 'URL must start with http:// or https://');
  // an admin-written description is not "generated"
  data.descriptionGenerated = false;
  return data;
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
    const ev = await Event.findByIdAndDelete(req.params.id);
    if (!ev) throw new HttpError(404, 'Event not found.');
    await Booking.deleteMany({ event: ev._id });
    await touchMeta(`Event "${ev.title}" deleted`);
    res.json({ ok: true });
  })
);

/* -------------------------------- users -------------------------------- */
const serializeUser = (u) => ({
  id: String(u._id),
  username: u.username,
  role: u.role,
  createdAt: u.createdAt,
  favouriteCount: (u.favourites || []).length,
});

router.get(
  '/users',
  wrap(async (req, res) => {
    const users = await User.find().select('-passwordHash').sort({ role: 1, username: 1 }).lean();
    res.json({ users: users.map(serializeUser) });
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
      await Comment.updateMany({ user: u._id }, { $set: { username: name } });
    }
    await u.save();
    await touchMeta(`User "${name}" updated`);
    res.json({ user: serializeUser(u.toObject()) });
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
    ]);
    await touchMeta(`User "${u.username}" deleted`);
    res.json({ ok: true });
  })
);

/* ------------------------------ locations ------------------------------ */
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
    const loc = await Location.findByIdAndDelete(req.params.id);
    if (!loc) throw new HttpError(404, 'Location not found.');
    const events = await Event.find({ venue: loc._id }).select('_id').lean();
    await Promise.all([
      Event.deleteMany({ venue: loc._id }),
      Booking.deleteMany({ event: { $in: events.map((e) => e._id) } }),
      Comment.deleteMany({ location: loc._id }),
      User.updateMany({}, { $pull: { favourites: loc._id } }),
    ]);
    await touchMeta(`Location "${loc.name}" deleted`);
    res.json({ ok: true, deletedEvents: events.length });
  })
);

module.exports = router;
