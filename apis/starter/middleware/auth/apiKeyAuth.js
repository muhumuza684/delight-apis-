const { ApiError } = require('../../utils/errors');
const { apiKey } = require('../../config/env');

/**
 * Simple, default auth for most client projects: one shared secret in the
 * x-api-key header. Fast to set up, fine for server-to-server integrations
 * or a single client. For per-user auth (a mobile app with individual user
 * accounts), use jwtAuth.js instead — swap the middleware, keep everything else.
 */
function apiKeyAuth(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key || key !== apiKey) {
    return next(new ApiError(401, 'Invalid or missing x-api-key'));
  }
  next();
}

module.exports = apiKeyAuth;
