/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Express application: JSON API under /api, the pre-built single page application
 * under /, and an SPA fallback so that every client-side URL (e.g. /locations/abc)
 * can be opened directly or refreshed.
 */
const path = require('path');
const express = require('express');
const { loadUser } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const adminRoutes = require('./routes/admin');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // Basic security headers (extra feature: security)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    // Not 'same-origin': OpenStreetMap's tile servers block tile requests that carry no Referer.
    // This sends only our origin (never paths or queries) to other sites.
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
    next();
  });

  app.use(express.json({ limit: '100kb' }));
  app.use('/api', loadUser);
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', userRoutes);
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  // Static client files. Bundled chunks have content hashes, so they can be cached.
  app.use(
    express.static(PUBLIC_DIR, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}app${path.sep}chunks${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );

  // SPA fallback: any other GET that is not a file returns index.html
  app.use((req, res, next) => {
    if (req.method !== 'GET' || path.extname(req.path)) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  });

  // Error handler: validation errors -> 400, our HttpErrors -> their status, else 500
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
    if (err && err.name === 'ValidationError') return res.status(400).json({ error: err.message });
    if (err && err.code === 11000) return res.status(409).json({ error: 'Duplicate value.' });
    const status = err && err.status ? err.status : 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Server error. Please try again.' : err.message });
  });

  return app;
}

module.exports = { createApp };
