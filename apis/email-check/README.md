# Email Verification/Validation API (Template #6 — Bryt Ma Tech UG)

Two complementary features in one API: **quality scoring** (is this email
real and safe to accept?) and **ownership verification** (does this person
actually control this inbox?).

Stack: Node.js, Express, SQLite, validator.js, Node's built-in DNS module.

## Feature 1 — Validation/scoring (`/validate`)
Checks, in order: format validity, disposable-domain detection, role-account
detection (admin@, support@, etc.), **real MX record lookup** (genuinely
queries DNS — not mocked), and typo suggestions against common providers
(e.g. `gmial.com` → `gmail.com`). Returns a 0–100 score and an
`accept` / `review` / `reject` recommendation.

## Feature 2 — OTP ownership verification (`/verify`)
Generates a 6-digit code, and confirms it against what the user submits —
the standard "verify your email" flow. **This template does not send real
email itself** — wire `/verify/send` to the Notifications API template (#4)
or any email provider to actually deliver the code. Until then, set
`EXPOSE_CODE_FOR_TESTING=true` to get the code back in the response for testing.

## Setup
```bash
npm install
cp .env.example .env    # set API_KEY
node server.js
```

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /health | No | Health check |
| POST | /validate | `x-api-key` | Score an email's quality/deliverability |
| POST | /verify/send | `x-api-key` | Generate a verification code |
| POST | /verify/confirm | `x-api-key` | Confirm a submitted code |

## Customizing per client
- **Disposable domain list**: `utils/lists.js` has a small starter set — for production scale, swap in a maintained package like `disposable-email-domains` (thousands of known domains, updated regularly).
- **Wire real delivery**: in `routes/otp.js`, after generating the code, call the Notifications API template's `/notifications/send` (channel: email) instead of just storing it.
- **MX caching**: results are cached 24h in `mx_cache` to avoid hammering DNS on repeat lookups of the same domain — tune `CACHE_TTL_HOURS` in `utils/mxCheck.js` per client's traffic pattern.
- **Scoring weights**: the point deductions in `routes/validate.js` are a reasonable starting default — adjust per client risk tolerance (e.g. a fintech client may want role-accounts to fully reject, not just "review").

## Testing
Import `postman_collection.json` into Postman, or:
```bash
curl -X POST http://localhost:4006/validate \
  -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"email":"someone@gmial.com"}'
```

## Security notes before going live
- Set `EXPOSE_CODE_FOR_TESTING=false` (or remove it) — codes must only reach the user via actual email delivery, never in the API response.
- Rate-limit `/verify/send` per email/IP more tightly than the default (already partially covered by `express-rate-limit`, but consider a stricter per-email cooldown to prevent spam/abuse).
