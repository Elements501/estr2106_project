/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Small HTTP helpers: async error forwarding and input validation.
 */
const { Types } = require('mongoose');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Wrap an async route handler so rejected promises reach the error middleware. */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function assertId(id, what = 'item') {
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, `${what} not found.`);
  return id;
}

/** Validate a string field. Returns the trimmed value (or '' when optional and missing). */
function str(value, label, { min = 0, max = 500, required = false } = {}) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string' && typeof value !== 'number') throw new HttpError(400, `${label} must be text.`);
  const v = String(value).trim();
  if (required && !v) throw new HttpError(400, `${label} is required.`);
  if (v && v.length < min) throw new HttpError(400, `${label} must be at least ${min} characters.`);
  if (v.length > max) throw new HttpError(400, `${label} must be at most ${max} characters.`);
  return v;
}

/** Validate an optional number field. Empty -> null. */
function num(value, label, { min = -Infinity, max = Infinity, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw new HttpError(400, `${label} is required.`);
    return null;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) throw new HttpError(400, `${label} must be a number.`);
  if (n < min || n > max) throw new HttpError(400, `${label} must be between ${min} and ${max}.`);
  return n;
}

/** Validate a whole number field. */
function int(value, label, { min = -Infinity, max = Infinity, required = false } = {}) {
  const n = num(value, label, { min, max, required });
  if (n !== null && !Number.isInteger(n)) throw new HttpError(400, `${label} must be a whole number.`);
  return n;
}

/** Validate an optional date-time (ISO 8601 or anything Date.parse understands). Empty -> null. */
function dateTime(value, label) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.length > 40 || Number.isNaN(Date.parse(value))) {
    throw new HttpError(400, `${label} must be a date and time.`);
  }
  return new Date(value);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function date(value, label, { required = false } = {}) {
  const v = str(value, label, { max: 10, required });
  if (v && (!DATE_RE.test(v) || Number.isNaN(Date.parse(v)))) throw new HttpError(400, `${label} must be YYYY-MM-DD.`);
  return v;
}

function time(value, label) {
  const v = str(value, label, { max: 5 });
  if (v && !TIME_RE.test(v)) throw new HttpError(400, `${label} must be hh:mm (24-hour).`);
  return v;
}

const USERNAME_RE = /^[A-Za-z0-9_.-]{3,30}$/;

function username(value) {
  const v = str(value, 'Username', { required: true, min: 3, max: 30 });
  if (!USERNAME_RE.test(v)) {
    throw new HttpError(400, 'Username may only contain letters, digits, ".", "_" and "-" (3-30 characters).');
  }
  return v;
}

function password(value) {
  if (typeof value !== 'string') throw new HttpError(400, 'Password is required.');
  if (value.length < 6 || value.length > 100) throw new HttpError(400, 'Password must be 6-100 characters.');
  return value;
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { HttpError, wrap, assertId, str, num, int, dateTime, date, time, username, password, escapeRegex };
