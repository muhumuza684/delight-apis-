const express = require('express');
const db = require('../db');

const router = express.Router();

function updateStatus(providerRef, status) {
  const result = db
    .prepare('UPDATE messages SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE provider_ref = ?')
    .run(status, providerRef);
  return result.changes > 0;
}

// POST /webhooks/delivery-status - real providers (Africa's Talking, SendGrid,
// Twilio) call something like this to confirm final delivery or bounce/failure.
router.post('/delivery-status', express.json(), (req, res) => {
  const { provider_ref, status } = req.body;
  if (!provider_ref || !['delivered', 'failed'].includes(status)) {
    return res.status(400).json({ error: 'provider_ref and a valid status (delivered|failed) are required' });
  }
  const updated = updateStatus(provider_ref, status);
  if (!updated) return res.status(404).json({ error: 'No message found for that provider_ref' });
  res.json({ received: true });
});

// POST /webhooks/simulate - TEST-ONLY, mimics a provider's delivery callback.
// Remove before going live with real providers.
router.post('/simulate', express.json(), (req, res) => {
  const { provider_ref, status } = req.body;
  if (!provider_ref || !['delivered', 'failed'].includes(status)) {
    return res.status(400).json({ error: 'provider_ref and a valid status (delivered|failed) are required' });
  }
  const updated = updateStatus(provider_ref, status);
  if (!updated) return res.status(404).json({ error: 'No message found for that provider_ref' });
  res.json({ message: `Message marked as ${status} (test simulation)` });
});

module.exports = router;
