const jwt = require('jsonwebtoken');
const { ApiError } = require('../../utils/errors');
const { jwtSecret } = require('../../config/env');

/**
 * Per-user auth via JWT Bearer token — use this instead of apiKeyAuth.js
 * when the project needs individual user identity (e.g. "this booking
 * belongs to THIS user"), not just "is this caller allowed to hit the API
 * at all". Pairs naturally with the Auth API template (#1) — that template's
 * signAccessToken() produces tokens this middleware can verify.
 */
function jwtAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Missing or malformed Authorization header'));
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid or expired token'));
  }
}

module.exports = jwtAuth;
