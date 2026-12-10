/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Mongoose schemas and models.
 *
 *   Location 1 ── * Event        (event.venue -> Location)
 *   Location 1 ── * Comment      (comment.location -> Location, comment.user -> User)
 *   User     * ── * Location     (user.favourites)
 *   User     * ── * Event        (event.likes)       [extra feature: likes]
 *   User     1 ── * Booking * ── 1 Event             [extra feature: booking]
 *   User     1 ── * Feedback (-> Location, optional)   [extra feature: feedback to the admin]
 *   User     1 ── * Notice                             (e.g. "your booking was cancelled")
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
    // in-app booking settings, set by the admin [extra feature: booking]
    bookingEnabled: { type: Boolean, default: true },
    bookingOpens: { type: Date, default: null }, // null = open now
    bookingCloses: { type: Date, default: null }, // null = no closing time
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
    // 1-5 stars; null on comments written before ratings existed
    rating: { type: Number, min: 1, max: 5, default: null },
  },
  { timestamps: true }
);

const bookingSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fullName: { type: String, trim: true, default: '', maxlength: 100 },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
    people: { type: Number, min: 1, max: 3, default: 1 }, // places this booking takes
  },
  { timestamps: true }
);
bookingSchema.index({ event: 1, user: 1 }, { unique: true });

const FEEDBACK_TOPICS = ['Wrong programme details', 'Facility issue', 'Website problem', 'Something else'];

const feedbackSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    username: { type: String, required: true },
    topic: { type: String, enum: FEEDBACK_TOPICS, required: true },
    message: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    location: { type: Schema.Types.ObjectId, ref: 'Location', default: null },
    venueName: { type: String, default: '' }, // kept if the venue is deleted later
    status: { type: String, enum: ['new', 'read', 'resolved'], default: 'new', index: true },
    reply: { type: String, trim: true, default: '', maxlength: 2000 },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const noticeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    text: { type: String, required: true, maxlength: 600 },
  },
  { timestamps: true }
);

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
const Feedback = model('Feedback', feedbackSchema);
const Notice = model('Notice', noticeSchema);

/** Record that the stored data changed (import or admin edit). */
async function touchMeta(action) {
  await Meta.updateOne(
    { key: 'dataset' },
    { $set: { lastUpdated: new Date(), lastAction: action } },
    { upsert: true }
  );
}

module.exports = { Location, Event, User, Comment, Booking, Meta, Feedback, Notice, FEEDBACK_TOPICS, touchMeta, Types };
