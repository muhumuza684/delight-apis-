const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');

const router = express.Router();
router.use(express.json());

const insertStmt = db.prepare(`
  INSERT INTO events (event_name, user_id, properties, occurred_at)
  VALUES (?, ?, ?, ?)
`);

function insertEvent({ event_name, user_id, properties, occurred_at }) {
  insertStmt.run(
    event_name,
    user_id || null,
    properties ? JSON.stringify(properties) : null,
    occurred_at || new Date().toISOString()
  );
}

const insertMany = db.transaction((events) => {
  for (const e of events) insertEvent(e);
});

// POST /events - track a single event
router.post(
  '/',
  apiKeyAuth,
  [
    body('event_name').isString().notEmpty(),
    body('user_id').optional().isString(),
    body('properties').optional().isObject(),
    body('occurred_at').optional().isISO8601(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    insertEvent(req.body);
    res.status(201).json({ message: 'Event recorded' });
  }
);

// POST /events/batch - track multiple events in one call (recommended for high volume)
router.post('/batch', apiKeyAuth, (req, res) => {
  const { events } = req.body;
  if (!Array.isArray(events) || events.length === 0) {
    return res.status(400).json({ error: 'events must be a non-empty array' });
  }
  if (events.length > 500) {
    return res.status(400).json({ error: 'Max 500 events per batch' });
  }

  const invalid = events.findIndex((e) => !e.event_name || typeof e.event_name !== 'string');
  if (invalid !== -1) {
    return res.status(400).json({ error: `Event at index ${invalid} is missing a valid event_name` });
  }

  insertMany(events);
  res.status(201).json({ message: `${events.length} events recorded` });
});

// GET /events - raw event listing/export, with filters
router.get('/', apiKeyAuth, (req, res) => {
  const { event_name, user_id, from, to, limit } = req.query;
  const filters = [];
  const params = [];

  if (event_name) { filters.push('event_name = ?'); params.push(event_name); }
  if (user_id) { filters.push('user_id = ?'); params.push(user_id); }
  if (from) { filters.push('occurred_at >= ?'); params.push(from); }
  if (to) { filters.push('occurred_at <= ?'); params.push(to); }

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const capLimit = Math.min(parseInt(limit, 10) || 100, 1000);

  const rows = db
    .prepare(`SELECT * FROM events ${whereClause} ORDER BY occurred_at DESC LIMIT ?`)
    .all(...params, capLimit);

  res.json({
    events: rows.map((r) => ({ ...r, properties: r.properties ? JSON.parse(r.properties) : null })),
  });
});

module.exports = router;
