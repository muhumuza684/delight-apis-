const express = require('express');
const db = require('../db');
const { apiKeyAuthNoQuota } = require('../middleware/auth');

const router = express.Router();

router.get('/usage', apiKeyAuthNoQuota, (req, res) => {
  const totals = db
    .prepare(
      'SELECT COUNT(*) as calls, SUM(prompt_tokens) as prompt_tokens, SUM(completion_tokens) as completion_tokens FROM usage_logs WHERE api_key_id = ?'
    )
    .get(req.apiKeyRecord.id);

  res.json({
    label: req.apiKeyRecord.label,
    requests_used: req.apiKeyRecord.requests_used,
    request_limit: req.apiKeyRecord.request_limit,
    remaining: req.apiKeyRecord.request_limit - req.apiKeyRecord.requests_used,
    total_calls_logged: totals.calls || 0,
    total_prompt_tokens: totals.prompt_tokens || 0,
    total_completion_tokens: totals.completion_tokens || 0,
  });
});

module.exports = router;
