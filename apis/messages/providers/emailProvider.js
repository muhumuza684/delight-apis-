const MOCK_MODE = process.env.EMAIL_MOCK !== 'false';

/**
 * Sends an email. In MOCK_MODE, simulates acceptance. To go live, replace
 * with a real call to SendGrid, Mailgun, AWS SES, or Postmark.
 */
async function sendEmail({ to, subject, body }) {
  if (MOCK_MODE) {
    return { provider_ref: 'email_mock_' + Date.now(), status: 'sent' };
  }

  // --- Real integration example (SendGrid) ---
  // const sgMail = require('@sendgrid/mail');
  // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  // const [resp] = await sgMail.send({ to, from: process.env.FROM_EMAIL, subject, text: body });
  // return { provider_ref: resp.headers['x-message-id'], status: 'sent' };

  throw new Error('Live email integration not configured. Set EMAIL_MOCK=true for testing.');
}

module.exports = { sendEmail, MOCK_MODE };
