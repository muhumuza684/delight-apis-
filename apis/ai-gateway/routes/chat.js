const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { apiKeyAuth } = require('../middleware/auth');
const { createChatCompletion } = require('../utils/openaiClient');

const router = express.Router();

router.post(
  '/completions',
  apiKeyAuth,
  [
    body('messages').isArray({ min: 1 }).withMessage('messages must be a non-empty array'),
    body('messages.*.role').isIn(['system', 'user', 'assistant']),
    body('messages.*.content').isString().notEmpty(),
    body('model').optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    try {
      const { messages, model } = req.body;
      const result = await createChatCompletion({ messages, model });

      db.prepare('UPDATE api_keys SET requests_used = requests_used + 1 WHERE id = ?').run(
        req.apiKeyRecord.id
      );
      db.prepare(
        'INSERT INTO usage_logs (api_key_id, endpoint, prompt_tokens, completion_tokens) VALUES (?, ?, ?, ?)'
      ).run(req.apiKeyRecord.id, '/v1/chat/completions', result.usage.prompt_tokens, result.usage.completion_tokens);

      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(502).json({ error: 'Upstream AI provider error', detail: err.message });
    }
  }
);

module.exports = router;
