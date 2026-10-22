const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');

const router = express.Router();
router.use(express.json());

// --- Resources (staff, rooms, chairs, etc.) ---

router.post('/resources', apiKeyAuth, [body('name').isString().notEmpty()], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

  const result = db.prepare('INSERT INTO resources (name) VALUES (?)').run(req.body.name);
  res.status(201).json({ id: result.lastInsertRowid, name: req.body.name });
});

router.get('/resources', apiKeyAuth, (req, res) => {
  res.json({ resources: db.prepare('SELECT * FROM resources ORDER BY id').all() });
});

// --- Services (what's being booked, and how long it takes) ---

router.post(
  '/services',
  apiKeyAuth,
  [
    body('name').isString().notEmpty(),
    body('duration_minutes').isInt({ min: 1 }),
    body('price').optional().isInt({ min: 0 }),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

    const { name, duration_minutes, price } = req.body;
    const result = db
      .prepare('INSERT INTO services (name, duration_minutes, price) VALUES (?, ?, ?)')
      .run(name, duration_minutes, price || null);

    res.status(201).json({ id: result.lastInsertRowid, name, duration_minutes, price: price || null });
  }
);

router.get('/services', apiKeyAuth, (req, res) => {
  res.json({ services: db.prepare('SELECT * FROM services ORDER BY id').all() });
});

module.exports = router;
