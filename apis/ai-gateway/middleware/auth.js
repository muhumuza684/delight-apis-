const db = require('../db');

function loadKey(req, res) {
  const key = req.headers['x-api-key'];

  if (!key) {
    res.status(401).json({ error: 'Missing x-api-key header' });
    return null;
  }

  const record = db.prepare('SELECT * FROM api_keys WHERE key = ?').get(key);

  if (!record || !record.active) {
    res.status(401).json({ error: 'Invalid or inactive API key' });
    return null;
  }

  return record;
}

// Enforces quota — use on billable endpoints (e.g. chat completions).
function apiKeyAuth(req, res, next) {
  const record = loadKey(req, res);
  if (!record) return;

  if (record.requests_used >= record.request_limit) {
    return res.status(429).json({ error: 'Request quota exceeded for this API key' });
  }

  req.apiKeyRecord = record;
  next();
}

// Validates the key but does NOT enforce quota — use for read-only endpoints
// like usage stats, which must stay visible even after quota is exhausted.
function apiKeyAuthNoQuota(req, res, next) {
  const record = loadKey(req, res);
  if (!record) return;

  req.apiKeyRecord = record;
  next();
}

function adminAuth(req, res, next) {
  const secret = req.headers['x-admin-secret'];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ error: 'Invalid admin secret' });
  }
  next();
}

module.exports = { apiKeyAuth, apiKeyAuthNoQuota, adminAuth };
