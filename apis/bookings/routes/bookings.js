const express = require('express');
const dayjs = require('dayjs');
const { v4: uuidv4 } = require('uuid');
const { body, query, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const { getAvailability, hasConflict } = require('../utils/scheduling');

const router = express.Router();
router.use(express.json());

// GET /availability?resource_id=&service_id=&date=YYYY-MM-DD
router.get(
  '/availability',
  apiKeyAuth,
  [
    query('resource_id').isInt(),
    query('service_id').isInt(),
    query('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be YYYY-MM-DD'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.query.service_id);
    if (!service) return res.status(404).json({ error: 'Service not found' });

    const slots = getAvailability({
      resourceId: req.query.resource_id,
      date: req.query.date,
      durationMinutes: service.duration_minutes,
    });

    res.json({ resource_id: Number(req.query.resource_id), date: req.query.date, service: service.name, available_slots: slots });
  }
);

// POST /bookings - create, with a conflict check as the authoritative guard
router.post(
  '/',
  apiKeyAuth,
  [
    body('resource_id').isInt(),
    body('service_id').isInt(),
    body('start_time').isISO8601().withMessage('start_time must be ISO 8601'),
    body('customer_name').isString().notEmpty(),
    body('customer_phone').optional().isString(),
    body('customer_email').optional().isEmail(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const { resource_id, service_id, start_time, customer_name, customer_phone, customer_email } = req.body;

    const resource = db.prepare('SELECT * FROM resources WHERE id = ?').get(resource_id);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });

    const service = db.prepare('SELECT * FROM services WHERE id = ?').get(service_id);
    if (!service) return res.status(404).json({ error: 'Service not found' });

    const endTime = dayjs(start_time).add(service.duration_minutes, 'minute').toISOString();

    if (hasConflict({ resourceId: resource_id, startTime: start_time, endTime })) {
      return res.status(409).json({ error: 'This time slot is no longer available for the selected resource' });
    }

    const reference = 'bkg_' + uuidv4();
    db.prepare(`
      INSERT INTO bookings (reference, resource_id, service_id, customer_name, customer_phone, customer_email, start_time, end_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(reference, resource_id, service_id, customer_name, customer_phone || null, customer_email || null, start_time, endTime);

    const record = db.prepare('SELECT * FROM bookings WHERE reference = ?').get(reference);
    res.status(201).json(record);
  }
);

// GET /bookings?resource_id=&date=&status=
router.get('/', apiKeyAuth, (req, res) => {
  const { resource_id, date, status } = req.query;
  const filters = [];
  const params = [];

  if (resource_id) { filters.push('resource_id = ?'); params.push(resource_id); }
  if (status) { filters.push('status = ?'); params.push(status); }
  if (date) { filters.push('date(start_time) = ?'); params.push(date); }

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const records = db.prepare(`SELECT * FROM bookings ${whereClause} ORDER BY start_time`).all(...params);

  res.json({ bookings: records });
});

// GET /bookings/:reference
router.get('/:reference', apiKeyAuth, (req, res) => {
  const record = db.prepare('SELECT * FROM bookings WHERE reference = ?').get(req.params.reference);
  if (!record) return res.status(404).json({ error: 'Booking not found' });
  res.json(record);
});

// PATCH /bookings/:reference/cancel
router.patch('/:reference/cancel', apiKeyAuth, (req, res) => {
  const record = db.prepare('SELECT * FROM bookings WHERE reference = ?').get(req.params.reference);
  if (!record) return res.status(404).json({ error: 'Booking not found' });
  if (record.status === 'cancelled') return res.status(409).json({ error: 'Booking already cancelled' });

  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE reference = ?").run(req.params.reference);
  res.json({ reference: req.params.reference, status: 'cancelled' });
});

module.exports = router;
