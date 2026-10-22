const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const smsProvider = require('../providers/smsProvider');
const emailProvider = require('../providers/emailProvider');

const router = express.Router();

function toResponse(record) {
  return {
    reference: record.reference,
    channel: record.channel,
    recipient: record.recipient,
    subject: record.subject,
    status: record.status,
    provider_ref: record.provider_ref,
    error_detail: record.error_detail,
    created_at: record.created_at,
    updated_at: record.updated_at,
  };
}

// POST /notifications/send
router.post(
  '/send',
  apiKeyAuth,
  [
    body('channel').isIn(['sms', 'email']).withMessage('channel must be sms or email'),
    body('to').notEmpty().withMessage('to (phone or email) is required'),
    body('body').isString().notEmpty().withMessage('body (message text) is required'),
    body('subject').if(body('channel').equals('email')).notEmpty().withMessage('subject required for email'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { channel, to, subject, body: messageBody } = req.body;
    const reference = 'msg_' + uuidv4();

    try {
      const result =
        channel === 'sms'
          ? await smsProvider.sendSms({ to, message: messageBody })
          : await emailProvider.sendEmail({ to, subject, body: messageBody });

      db.prepare(`
        INSERT INTO messages (reference, channel, recipient, subject, body, status, provider_ref)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(reference, channel, to, subject || null, messageBody, result.status, result.provider_ref);

      const record = db.prepare('SELECT * FROM messages WHERE reference = ?').get(reference);
      res.status(201).json(toResponse(record));
    } catch (err) {
      db.prepare(`
        INSERT INTO messages (reference, channel, recipient, subject, body, status, error_detail)
        VALUES (?, ?, ?, ?, ?, 'failed', ?)
      `).run(reference, channel, to, subject || null, messageBody, err.message);

      res.status(502).json({ error: 'Notification provider error', detail: err.message });
    }
  }
);

// GET /notifications/:reference
router.get('/:reference', apiKeyAuth, (req, res) => {
  const record = db.prepare('SELECT * FROM messages WHERE reference = ?').get(req.params.reference);
  if (!record) return res.status(404).json({ error: 'Message not found' });
  res.json(toResponse(record));
});

// GET /notifications - list recent, optional ?channel= filter
router.get('/', apiKeyAuth, (req, res) => {
  const { channel } = req.query;
  const records = channel
    ? db.prepare('SELECT * FROM messages WHERE channel = ? ORDER BY created_at DESC LIMIT 100').all(channel)
    : db.prepare('SELECT * FROM messages ORDER BY created_at DESC LIMIT 100').all();
  res.json({ messages: records.map(toResponse) });
});

module.exports = router;
