# SMS/Notifications API (Template #4 — Bryt Ma Tech UG)

Unified notification API for SMS and email, with a message log and
delivery-status webhooks. One endpoint, one auth pattern, two channels.

Stack: Node.js, Express, SQLite.

## Setup
```bash
npm install
cp .env.example .env    # set API_KEY
node server.js
```

## Mock mode (default, free to test)
Both `SMS_MOCK` and `EMAIL_MOCK` default to `true` — messages are logged and
marked "sent" without calling any real provider. Use `POST /webhooks/simulate`
to mimic a provider's delivery confirmation. Remove that route before going live.

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /health | No | Health check |
| POST | /notifications/send | `x-api-key` | Send an SMS or email |
| GET | /notifications/:reference | `x-api-key` | Check one message's status |
| GET | /notifications?channel=sms\|email | `x-api-key` | List recent messages, optional filter |
| POST | /webhooks/delivery-status | Provider-specific | Real provider's delivery callback |
| POST | /webhooks/simulate | None (test-only) | Manually mark a mock message delivered/failed |

## Going live — what to change per client
- **SMS**: register with Africa's Talking (great for Uganda/East Africa — SMS + USSD in one place) or Twilio for global reach. Fill in the real call in `providers/smsProvider.js`, set `SMS_MOCK=false`.
- **Email**: register with SendGrid, Mailgun, or AWS SES. Fill in `providers/emailProvider.js`, set `EMAIL_MOCK=false`.
- **Templates**: for repeated message types (OTP, welcome email, receipt), add a `templates/` folder and a `template_id` field to the send request instead of always sending raw `body` text.
- **Remove `/webhooks/simulate`** before deployment.

## Testing
Import `postman_collection.json` into Postman, or:
```bash
curl -X POST http://localhost:4004/notifications/send \
  -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"channel":"sms","to":"+256700000000","body":"Your OTP is 482913"}'
```
