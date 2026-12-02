/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Mongoose schemas and models.
 *
 *   Location 1 ── * Event        (event.venue -> Location)
 *   Location 1 ── * Comment      (comment.location -> Location, comment.user -> User)
 *   User     * ── * Location     (user.favourites)
 *   User     * ── * Event        (event.likes)       [extra feature: likes]
 *   User     1 ── * Booking * ── 1 Event             [extra feature: booking]
 *   Meta     (single document "dataset" holding the last-updated time)
 */
const { Schema, model, Types } = require('mongoose');

const locationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 200 },
    district: { type: String, required: true, trim: true, maxlength: 100 },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    address: { type: String, trim: true, default: '', maxlength: 300 },
    phone: { type: String, trim: true, default: '', maxlength: 50 },
    // The English venue name (EN_VENUE) used to match activities during pre-processing.
    sourceVenueName: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const eventSchema = new Schema(
  {
    activityNo: { type: String, trim: true, default: '' }, // ACTIVITY_NO from the feed
    title: { type: String, required: true, trim: true, maxlength: 300 }, // EN_PGM_NAME
    venue: { type: Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
    activityType: { type: String, trim: true, default: '' }, // EN_ACT_TYPE_NAME
    startDate: { type: String, default: '' }, // YYYY-MM-DD (PGM_START_DATE)
    endDate: { type: String, default: '' }, // YYYY-MM-DD (PGM_END_DATE)
    days: { type: String, trim: true, default: '' }, // EN_DAY
    startTime: { type: String, default: '' }, // hh:mm (PGM_START_TIME)
    endTime: { type: String, default: '' }, // hh:mm (PGM_END_TIME)
    description: { type: String, trim: true, default: '', maxlength: 3000 },
    descriptionGenerated: { type: Boolean, default: false }, // true when EN_NOTES was empty
    presenter: { type: String, trim: true, default: 'Leisure and Cultural Services Department' },
    targetGroup: { type: String, trim: true, default: '' }, // EN_TARGET_GRP
    minAge: { type: Number, default: null },
    maxAge: { type: Number, default: null },
    fee: { type: Number, default: null },
    quota: { type: Number, default: null },
    placesLeft: { type: Number, default: null },
    enrolMethod: { type: String, trim: true, default: '' },
    url: { type: String, trim: true, default: '' },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

const userSchema = new Schema(
  {
    username: { type: String, required: true, trim: true, unique: true, minlength: 3, maxlength: 30 },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    favourites: [{ type: Schema.Types.ObjectId, ref: 'Location' }],
  },
  { timestamps: true }
);

const commentSchema = new Schema(
  {
    location: { type: Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true }, // denormalised for fast display
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  },
  { timestamps: true }
);

const bookingSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);
bookingSchema.index({ event: 1, user: 1 }, { unique: true });

const metaSchema = new Schema({
  key: { type: String, required: true, unique: true },
  lastUpdated: { type: Date, required: true },
  importedAt: { type: Date },
  lastAction: { type: String, default: '' },
  source: { type: String, default: '' },
});

const Location = model('Location', locationSchema);
const Event = model('Event', eventSchema);
const User = model('User', userSchema);
const Comment = model('Comment', commentSchema);
const Booking = model('Booking', bookingSchema);
const Meta = model('Meta', metaSchema);

/** Record that the stored data changed (import or admin edit). */
async function touchMeta(action) {
  await Meta.updateOne(
    { key: 'dataset' },
    { $set: { lastUpdated: new Date(), lastAction: action } },
    { upsert: true }
  );
}

module.exports = { Location, Event, User, Comment, Booking, Meta, touchMeta, Types };
