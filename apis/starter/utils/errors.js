/**
 * Throw this anywhere in a route to produce a clean, standardized error
 * response instead of a generic 500. Example:
 *   throw new ApiError(404, 'User not found');
 */
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Wraps an async route handler so any thrown error (or rejected promise)
 * is automatically forwarded to the error-handling middleware, instead of
 * needing a try/catch in every single route. Usage:
 *   router.get('/', asyncHandler(async (req, res) => { ... }));
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { ApiError, asyncHandler };
