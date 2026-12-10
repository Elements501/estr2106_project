/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Central configuration. Every value can be overridden with an environment variable,
 * but the defaults work out of the box on the grading environment
 * (Node.js v18.17.0 + MongoDB 8.0.13 running locally on the default port).
 */
const crypto = require('crypto');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  // 127.0.0.1 instead of "localhost": Node 18 may resolve localhost to ::1 (IPv6),
  // while a default MongoDB install only listens on IPv4.
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/courtside_hk',
  // A random secret is generated on every start unless one is provided.
  // Consequence: restarting the server logs everybody out, which is acceptable here.
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  sessionHours: 12,
  cookieName: 'cs_session',
  cookieSecure: process.env.COOKIE_SECURE === '1',
  presenter: 'Leisure and Cultural Services Department',
};
