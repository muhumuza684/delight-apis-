const MOCK_MODE = process.env.SMS_MOCK !== 'false';

/**
 * Sends an SMS. In MOCK_MODE, simulates the provider accepting the message
 * (real SMS providers return immediately with a queued status, then confirm
 * delivery async via webhook/callback). To go live, replace this with a real
 * call to Africa's Talking, Twilio, or another SMS gateway.
 */
async function sendSms({ to, message }) {
  if (MOCK_MODE) {
    return { provider_ref: 'sms_mock_' + Date.now(), status: 'sent' };
  }

  // --- Real integration example (Africa's Talking) ---
  // const AfricasTalking = require('africastalking')({
  //   apiKey: process.env.AT_API_KEY,
  //   username: process.env.AT_USERNAME,
  // });
  // const resp = await AfricasTalking.SMS.send({ to, message });
  // return { provider_ref: resp.SMSMessageData.Recipients[0].messageId, status: 'sent' };

  throw new Error('Live SMS integration not configured. Set SMS_MOCK=true for testing.');
}

module.exports = { sendSms, MOCK_MODE };
