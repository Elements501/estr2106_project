#!/usr/bin/env node
/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Step 2 of the data pipeline: data/processed.json  ->  local MongoDB
 *
 *   node scripts/import.js                 replace locations/events (comments, bookings and
 *                                          favourites of removed venues are cleaned up)
 *   node scripts/import.js --reset-users   also delete every user and recreate the demo accounts
 *
 * Demo accounts are created if they do not exist:
 *   admin / admin123 (admin),  user1 / user123,  user2 / user123
 */
const fs = require('fs');
const path = require('path');
const db = require('../server/db');
const { Location, Event, User, Comment, Booking, Meta, Feedback, Notice } = require('../server/models');
const { hashPassword } = require('../server/utils/security');

const DATA_FILE = path.join(__dirname, '..', 'data', 'processed.json');
const DEMO_USERS = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'user1', password: 'user123', role: 'user' },
  { username: 'user2', password: 'user123', role: 'user' },
];

async function main() {
  if (!fs.existsSync(DATA_FILE)) {
    console.error('[import] data/processed.json not found. Run "npm run preprocess" first.');
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  await db.connect();

  // Replace all location + event data (comments/bookings/favourites are linked by id, so they are cleared too)
  await Promise.all([Location.deleteMany({}), Event.deleteMany({}), Comment.deleteMany({}), Booking.deleteMany({})]);
  await User.updateMany({}, { $set: { favourites: [] } });
  // feedback keeps its text and the venue's name, but no longer links to a venue id
  await Feedback.updateMany({}, { $set: { location: null } });
  if (process.argv.includes('--reset-users')) await Promise.all([User.deleteMany({}), Feedback.deleteMany({}), Notice.deleteMany({})]);

  const locs = await Location.insertMany(data.locations);
  const idByName = new Map(locs.map((l) => [l.name, l._id]));
  const events = data.events.map(({ venueName, ...rest }) => ({ ...rest, venue: idByName.get(venueName) }));
  const missing = events.filter((e) => !e.venue).length;
  if (missing) console.warn(`[import] ${missing} events skipped: venue not found.`);
  await Event.insertMany(events.filter((e) => e.venue));

  for (const u of DEMO_USERS) {
    if (!(await User.exists({ username: u.username }))) {
      await User.create({ username: u.username, role: u.role, passwordHash: await hashPassword(u.password) });
      console.log(`[import] created ${u.role} account: ${u.username} / ${u.password}`);
    }
  }

  const now = new Date();
  await Meta.updateOne(
    { key: 'dataset' },
    { $set: { lastUpdated: now, importedAt: now, lastAction: 'Dataset imported', source: data.source || '' } },
    { upsert: true }
  );

  console.log(`[import] ${locs.length} locations and ${events.length - missing} events stored in MongoDB.`);
  console.log(`[import] last updated time set to ${now.toLocaleString()}`);
  await db.disconnect();
}

main().catch(async (err) => {
  console.error('[import] failed:', err.message || err);
  await db.disconnect().catch(() => {});
  process.exit(1);
});
