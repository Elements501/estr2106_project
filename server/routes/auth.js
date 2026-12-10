/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Non-user actions: log in as user / log in as admin, log out, current session.
 */
const express = require('express');
const { User } = require('../models');
const { wrap, HttpError, str } = require('../utils/http');
const { verifyPassword, isLoginBlocked, recordLoginFailure, clearLoginFailures } = require('../utils/security');
const { setSession, clearSession, publicUser } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/login',
  wrap(async (req, res) => {
    const username = str(req.body.username, 'Username', { required: true, max: 30 });
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const role = req.body.role === 'admin' ? 'admin' : 'user';
    if (!password) throw new HttpError(400, 'Password is required.');

    const ip = req.ip || req.socket.remoteAddress || '';
    const wait = isLoginBlocked(ip, username);
    if (wait) throw new HttpError(429, `Too many failed attempts. Try again in ${Math.ceil(wait / 60)} minute(s).`);

    const user = await User.findOne({ username }).lean();
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!ok) {
      recordLoginFailure(ip, username);
      // Same message for unknown user and wrong password, so usernames cannot be probed.
      throw new HttpError(401, 'Incorrect username or password.');
    }
    if (user.role !== role) {
      throw new HttpError(
        403,
        role === 'admin' ? 'This account is not an admin account.' : 'This is an admin account. Please use the Admin login.'
      );
    }
    clearLoginFailures(ip, username);
    setSession(res, user);
    res.json({ user: publicUser(user) });
  })
);

router.post('/logout', (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

module.exports = router;
