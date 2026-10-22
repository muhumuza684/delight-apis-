const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// POST /admin/keys - issue a new API key for a client
router.post(
  '/keys',
  adminAuth,
  [
    body('label').isString().notEmpty().withMessage('label is required (e.g. client/company name)'),
    body('request_limit').optional().isInt({ min: 1 }),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { label, request_limit } = req.body;
    const key = 'sk_' + crypto.randomBytes(24).toString('hex');

    const result = db
      .prepare('INSERT INTO api_keys (key, label, request_limit) VALUES (?, ?, ?)')
      .run(key, label, request_limit || 1000);

    res.status(201).json({
      id: result.lastInsertRowid,
      key,
      label,
      request_limit: request_limit || 1000,
    });
  }
);

// GET /admin/keys - list all issued keys
router.get('/keys', adminAuth, (req, res) => {
  const keys = db
    .prepare('SELECT id, key, label, request_limit, requests_used, active, created_at FROM api_keys')
    .all();
  res.json({ keys });
});

// PATCH /admin/keys/:id/revoke - deactivate a key
router.patch('/keys/:id/revoke', adminAuth, (req, res) => {
  const result = db.prepare('UPDATE api_keys SET active = 0 WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Key not found' });
  }
  res.json({ message: 'Key revoked' });
});

module.exports = router;
