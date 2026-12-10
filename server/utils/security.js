/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Security helpers built only on Node's crypto module (no extra packages):
 *  - scrypt password hashing with a per-user random salt
 *  - HMAC-SHA256 signed session tokens (stored in an httpOnly, SameSite=Strict cookie)
 *  - a small in-memory login rate limiter
 */
const crypto = require('crypto');
const { promisify } = require('util');
const config = require('../config');

const scrypt = promisify(crypto.scrypt);
const KEY_LEN = 64;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, KEY_LEN);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [alg, saltHex, hashHex] = stored.split('$');
  if (alg !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function signToken(payload) {
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', config.sessionSecret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', config.sessionSecret).update(body).digest('base64url');
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

/* ---- login rate limiting: max 5 failures per (ip, username) per 10 minutes ---- */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 5;
const failures = new Map(); // key -> { count, first }

function loginKey(ip, username) {
  return `${ip}|${String(username).toLowerCase()}`;
}

function isLoginBlocked(ip, username) {
  const rec = failures.get(loginKey(ip, username));
  if (!rec) return 0;
  if (Date.now() - rec.first > WINDOW_MS) {
    failures.delete(loginKey(ip, username));
    return 0;
  }
  return rec.count >= MAX_FAILURES ? Math.ceil((rec.first + WINDOW_MS - Date.now()) / 1000) : 0;
}

function recordLoginFailure(ip, username) {
  const key = loginKey(ip, username);
  const rec = failures.get(key);
  if (!rec || Date.now() - rec.first > WINDOW_MS) failures.set(key, { count: 1, first: Date.now() });
  else rec.count += 1;
}

function clearLoginFailures(ip, username) {
  failures.delete(loginKey(ip, username));
}

module.exports = {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  isLoginBlocked,
  recordLoginFailure,
  clearLoginFailures,
};
