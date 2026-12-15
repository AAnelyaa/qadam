'use strict';
const express = require('express');
const path = require('node:path');
const pool = require('./db');
const photoLibrary = require('./photo-library.json');
const { validateDestination, validateTrip } = require('./validation');
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.path.startsWith('/api/')) res.setHeader('Cache-Control', 'no-store');
  next();
});
const cardColumns = `id, name, category, image, description,
  photo_author AS "photoAuthor", photo_license AS "photoLicense",
  photo_source AS "photoSource", photo_license_url AS "photoLicenseUrl"`;
const requestColumns = `id, name, email, TO_CHAR(travel_date, 'YYYY-MM-DD') AS date,
  guests, message, created_at AS "createdAt"`;

// Route 1: fetch the real destination records for the public catalogue.
app.get('/api/destinations', async (req, res) => {
  const result = await pool.query(`SELECT ${cardColumns} FROM destinations ORDER BY id`);
  res.status(200).json(result.rows);
});

// Route 2: validate and add an admin-created destination with approved photo credits.
app.post('/api/destinations', async (req, res) => {
  const { value, fields } = validateDestination(req.body);
  if (Object.keys(fields).length > 0) {
    return res.status(400).json({ error: 'Please correct the destination fields.', fields });
  }
  const photo = photoLibrary[value.image];
  try {
    const result = await pool.query(
      `INSERT INTO destinations
       (name, category, image, description, photo_author, photo_license, photo_source, photo_license_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING ${cardColumns}`,
      [value.name, value.category, value.image, value.description,
        photo.author, photo.license, photo.source, photo.licenseUrl]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') return res.status(400).json({ error: 'A destination with this name already exists.', fields: { name: 'Use a different destination name.' } });
    throw error;
  }
});

// Route 3: remove a destination by a validated, parameterised ID.
app.delete('/api/destinations/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Destination ID must be a positive integer.' });
  }
  const result = await pool.query('DELETE FROM destinations WHERE id = $1 RETURNING id', [id]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'Destination not found.' });
  // HTTP 204 must not contain a response body (including JSON).
  res.status(204).end();
});

// Route 4: recheck visitor input independently from the browser and save it.
app.post('/api/trip-requests', async (req, res) => {
  const { value, fields } = validateTrip(req.body);
  if (Object.keys(fields).length > 0) {
    return res.status(400).json({ error: 'Please correct the highlighted fields.', fields });
  }
  const result = await pool.query(
    `INSERT INTO trip_requests (name, email, travel_date, guests, message)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${requestColumns}`,
    [value.name, value.email, value.date, value.guests, value.message]
  );
  res.status(201).json(result.rows[0]);
});

// Route 5: list persisted visitor submissions for the local admin page.
app.get('/api/trip-requests', async (req, res) => {
  const result = await pool.query(`SELECT ${requestColumns} FROM trip_requests ORDER BY created_at DESC, id DESC`);
  res.status(200).json(result.rows);
});
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { dotfiles: 'deny' }));
app.use((req, res) => res.status(404).type('text').send('Page not found. Return to /index.html.'));
// Express 5 forwards rejected async route promises to this handler.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Send valid JSON.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
  console.error('Request failed:', error);
  res.status(500).json({ error: 'The server could not complete your request. Please try again.' });
});
module.exports = app;
