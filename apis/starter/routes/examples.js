const express = require('express');
const { sendSuccess } = require('../utils/apiResponse');
const { ApiError, asyncHandler } = require('../utils/errors');
const apiKeyAuth = require('../middleware/auth/apiKeyAuth');
const jwtAuth = require('../middleware/auth/jwtAuth');

const router = express.Router();

/**
 * This whole file is a worked example, not a real feature — delete it once
 * you've copied the patterns you need into your actual routes. It exists so
 * a fresh clone of this template can be smoke-tested end to end immediately.
 */

// Example: API-key-protected route
router.get('/examples/api-key-protected', apiKeyAuth, (req, res) => {
  sendSuccess(res, { message: 'You authenticated with a valid API key.' });
});

// Example: JWT-protected route (requires a real token; see README for how to generate one for testing)
router.get('/examples/jwt-protected', jwtAuth, (req, res) => {
  sendSuccess(res, { message: 'You authenticated with a valid JWT.', user: req.user });
});

// Example: a route that throws a clean, expected error via ApiError
router.get('/examples/expected-error', apiKeyAuth, (req, res) => {
  throw new ApiError(400, 'This is what a deliberate, expected error looks like.', {
    hint: 'Use ApiError(statusCode, message, details) anywhere in a route.',
  });
});

// Example: an async route using asyncHandler, so a thrown/rejected error
// is still caught and handled cleanly without a try/catch here.
router.get('/examples/async-error', apiKeyAuth, asyncHandler(async (req, res) => {
  await Promise.resolve(); // stand-in for a real async operation (DB call, API call, etc.)
  throw new ApiError(422, 'This async error was still caught cleanly.');
}));

// Example: an unexpected crash (no ApiError) — proves the error handler
// catches genuinely unhandled exceptions too, not just deliberate ones.
router.get('/examples/unexpected-crash', apiKeyAuth, (req, res) => {
  const undefinedThing = undefined;
  undefinedThing.thisWillCrash(); // deliberately throws a TypeError
});

module.exports = router;
