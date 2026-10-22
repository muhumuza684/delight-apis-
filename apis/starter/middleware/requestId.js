const { v4: uuidv4 } = require('uuid');

/**
 * Attaches a unique ID to every request, exposed both on req.id (for logging)
 * and as an X-Request-Id response header (so a client can quote it back to
 * you when reporting an issue — turns "it didn't work" into a traceable log line).
 */
function requestId(req, res, next) {
  req.id = uuidv4();
  res.setHeader('X-Request-Id', req.id);
  next();
}

module.exports = requestId;
