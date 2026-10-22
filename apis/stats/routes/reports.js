const express = require('express');
const { query, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');

const router = express.Router();

function dateFilters(req) {
  const filters = [];
  const params = [];
  if (req.query.event_name) { filters.push('event_name = ?'); params.push(req.query.event_name); }
  if (req.query.from) { filters.push('occurred_at >= ?'); params.push(req.query.from); }
  if (req.query.to) { filters.push('occurred_at <= ?'); params.push(req.query.to); }
  return { whereClause: filters.length ? `WHERE ${filters.join(' AND ')}` : '', params };
}

// GET /reports/summary?event_name=&from=&to=
router.get('/summary', apiKeyAuth, (req, res) => {
  const { whereClause, params } = dateFilters(req);

  const totals = db
    .prepare(`SELECT COUNT(*) as total_events, COUNT(DISTINCT user_id) as unique_users FROM events ${whereClause}`)
    .get(...params);

  const byEvent = db
    .prepare(`SELECT event_name, COUNT(*) as count FROM events ${whereClause} GROUP BY event_name ORDER BY count DESC LIMIT 20`)
    .all(...params);

  res.json({ ...totals, breakdown_by_event: byEvent });
});

// GET /reports/timeseries?event_name=&interval=day|hour&from=&to=
router.get(
  '/timeseries',
  apiKeyAuth,
  [query('interval').optional().isIn(['hour', 'day'])],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const interval = req.query.interval || 'day';
    const strftimeFmt = interval === 'hour' ? '%Y-%m-%dT%H:00:00' : '%Y-%m-%d';
    const { whereClause, params } = dateFilters(req);

    const rows = db
      .prepare(`
        SELECT strftime('${strftimeFmt}', occurred_at) as bucket, COUNT(*) as count
        FROM events ${whereClause}
        GROUP BY bucket
        ORDER BY bucket ASC
      `)
      .all(...params);

    res.json({ interval, series: rows });
  }
);

// GET /reports/top-properties?event_name=&property_key=&limit=
router.get(
  '/top-properties',
  apiKeyAuth,
  [
    query('event_name').notEmpty(),
    query('property_key').notEmpty(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const { event_name, property_key } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

    const rows = db
      .prepare(`SELECT properties FROM events WHERE event_name = ? AND properties IS NOT NULL`)
      .all(event_name);

    const counts = {};
    for (const row of rows) {
      try {
        const props = JSON.parse(row.properties);
        const value = props[property_key];
        if (value !== undefined && value !== null) {
          const key = String(value);
          counts[key] = (counts[key] || 0) + 1;
        }
      } catch {
        // skip malformed properties rather than failing the whole report
      }
    }

    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([value, count]) => ({ value, count }));

    res.json({ event_name, property_key, top_values: sorted });
  }
);

module.exports = router;
