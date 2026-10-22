const { ApiError } = require('../utils/errors');

/**
 * Every error in the app funnels here — thrown ApiErrors, validation
 * failures, or genuinely unexpected crashes — and leaves as the same JSON
 * shape: { success: false, error: { message, details, request_id } }.
 * The request_id lets you find the exact log line for any error a client reports.
 */
function errorHandler(err, req, res, next) {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const message = statusCode === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message;

  console.error(`[${req.id}] ${statusCode} ${req.method} ${req.originalUrl} — ${err.message}`);
  if (statusCode === 500) console.error(err.stack);

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      details: err instanceof ApiError ? err.details : undefined,
      request_id: req.id,
    },
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { message: 'Not found', request_id: req.id },
  });
}

module.exports = { errorHandler, notFoundHandler };
