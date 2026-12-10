/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Session handling. The session token lives in an httpOnly cookie, so page scripts
 * can never read it (XSS-resistant), and SameSite=Strict blocks cross-site requests (CSRF).
 * The user is re-loaded from MongoDB on every request, so a deleted user or a changed
 * role takes effect immediately.
 */
const config = require('../config');
const { User } = require('../models');
const { signToken, verifyToken } = require('../utils/security');

function parseCookies(header = '') {
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx < 0) return;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  });
  return out;
}

async function loadUser(req, res, next) {
  try {
    const token = parseCookies(req.headers.cookie)[config.cookieName];
    const payload = verifyToken(token);
    if (payload) {
      const user = await User.findById(payload.uid).select('username role favourites').lean();
      if (user && user.role === payload.role) req.user = user;
    }
    next();
  } catch (err) {
    next(err);
  }
}

function setSession(res, user) {
  const maxAge = config.sessionHours * 3600 * 1000;
  const token = signToken({ uid: String(user._id), role: user.role, exp: Date.now() + maxAge });
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.cookieSecure,
    maxAge,
    path: '/',
  });
}

function clearSession(res) {
  res.clearCookie(config.cookieName, { httpOnly: true, sameSite: 'strict', secure: config.cookieSecure, path: '/' });
}

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in first.' });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in first.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access only.' });
  next();
}

const publicUser = (u) => ({ id: String(u._id), username: u.username, role: u.role });

module.exports = { loadUser, setSession, clearSession, requireAuth, requireAdmin, publicUser };
