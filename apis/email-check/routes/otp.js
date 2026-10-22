const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');

const router = express.Router();

const CODE_EXPIRES_MINUTES = parseInt(process.env.CODE_EXPIRES_MINUTES || '10', 10);
const MAX_ATTEMPTS = 5;

function generateCode() {
  return crypto.randomInt(100000, 999999).toString();
}

// POST /verify/send - generates and "sends" a verification code.
// This template does NOT send real email itself — wire it to the
// Notifications API template (or any email provider) to actually deliver it.
// In the meantime, the code is returned directly in the response so the
// whole flow can be tested end-to-end without a live email integration.
router.post(
  '/send',
  apiKeyAuth,
  [body('email').isEmail().withMessage('valid email is required')],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const email = req.body.email.trim().toLowerCase();
    const code = generateCode();
    const expiresAt = new Date(Date.now() + CODE_EXPIRES_MINUTES * 60 * 1000).toISOString();

    db.prepare('INSERT INTO verification_codes (email, code, expires_at) VALUES (?, ?, ?)').run(
      email,
      code,
      expiresAt
    );

    const response = { email, message: 'Verification code generated', expires_in_minutes: CODE_EXPIRES_MINUTES };
    if (process.env.EXPOSE_CODE_FOR_TESTING === 'true') {
      response.code = code; // TEST-ONLY: remove EXPOSE_CODE_FOR_TESTING before going live
    }
    res.status(201).json(response);
  }
);

// POST /verify/confirm - checks a submitted code against the latest sent one.
router.post(
  '/confirm',
  apiKeyAuth,
  [body('email').isEmail(), body('code').isLength({ min: 6, max: 6 })],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const email = req.body.email.trim().toLowerCase();
    const { code } = req.body;

    const record = db
      .prepare('SELECT * FROM verification_codes WHERE email = ? ORDER BY created_at DESC LIMIT 1')
      .get(email);

    if (!record) {
      return res.status(404).json({ error: 'No verification code found for this email' });
    }
    if (record.verified) {
      return res.status(409).json({ error: 'This code has already been used' });
    }
    if (new Date(record.expires_at) < new Date()) {
      return res.status(410).json({ error: 'Verification code expired' });
    }
    if (record.attempts >= MAX_ATTEMPTS) {
      return res.status(429).json({ error: 'Too many failed attempts for this code' });
    }

    if (record.code !== code) {
      db.prepare('UPDATE verification_codes SET attempts = attempts + 1 WHERE id = ?').run(record.id);
      return res.status(401).json({ error: 'Incorrect code', attempts_remaining: MAX_ATTEMPTS - (record.attempts + 1) });
    }

    db.prepare('UPDATE verification_codes SET verified = 1 WHERE id = ?').run(record.id);
    res.json({ email, verified: true });
  }
);

module.exports = router;
