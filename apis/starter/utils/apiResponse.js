/**
 * Every successful response across every client project built from this
 * template has the same shape: { success: true, data: ... }. Consistency
 * here means any frontend/client code written against one endpoint already
 * knows the shape of every other endpoint.
 */
function sendSuccess(res, data, statusCode = 200) {
  res.status(statusCode).json({ success: true, data });
}

module.exports = { sendSuccess };
