# AI-Wrapper API (Template #2 — Bryt Ma Tech UG)

A sellable proxy layer around OpenAI's chat completions, with your own API-key
issuance, per-client usage quotas, and usage logging so you can bill clients
however you like (per request, per token, or flat monthly tiers you enforce
via `request_limit`).

Stack: Node.js, Express, SQLite, OpenAI SDK.

## How it works
- **You** are the admin. You issue API keys to clients via `/admin/keys` (protected by `ADMIN_SECRET`).
- **Clients** call `/v1/chat/completions` with their issued key in the `x-api-key` header — they never see or need your real OpenAI key.
- Every call is logged (tokens used) and counted against that client's `request_limit`.
- Once a client's requests are exhausted, they get a `429` — you decide when/whether to raise their limit (upsell moment).

## Setup
```bash
npm install
cp .env.example .env
# Add your real OPENAI_API_KEY and set MOCK_MODE=false to go live
node server.js
```

**Mock mode**: if `OPENAI_API_KEY` is not set (or `MOCK_MODE=true`), the API returns
realistic fake completions instead of calling OpenAI. This lets you test and
demo the entire system — auth, quotas, logging — for free, with zero API cost,
before wiring in a real (paid) key.

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /health | No | Health check + shows if running in mock mode |
| POST | /admin/keys | `x-admin-secret` | Issue a new client API key |
| GET | /admin/keys | `x-admin-secret` | List all issued keys |
| PATCH | /admin/keys/:id/revoke | `x-admin-secret` | Deactivate a key |
| POST | /v1/chat/completions | `x-api-key` | Send messages, get AI completion |
| GET | /v1/usage | `x-api-key` | Client checks their own usage/remaining quota |

## Customizing per client
- **Pricing tiers**: set `request_limit` when issuing a key — e.g. 100 (free trial), 5000 (paid plan).
- **Swap AI provider**: only `utils/openaiClient.js` needs to change to call Anthropic/Gemini instead — the rest of the API (auth, quotas, logging) stays identical.
- **Billing integration**: hook `usage_logs` into a Stripe metered-billing job (cron that reads token totals and reports usage to Stripe).
- **Streaming responses**: the OpenAI SDK supports streaming — swap `chat.completions.create` for the streaming variant and pipe to the response if a client wants that.

## Testing
Import `postman_collection.json` into Postman, or use curl:
```bash
# 1. Create a client key (as admin)
curl -X POST http://localhost:4002/admin/keys \
  -H "Content-Type: application/json" -H "x-admin-secret: YOUR_ADMIN_SECRET" \
  -d '{"label":"Acme Inc","request_limit":1000}'

# 2. Use that key to chat
curl -X POST http://localhost:4002/v1/chat/completions \
  -H "Content-Type: application/json" -H "x-api-key: CLIENT_KEY_HERE" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

## Security notes before selling/deploying
- Set a strong random `ADMIN_SECRET` — this key can mint unlimited client keys.
- Never expose the admin endpoints publicly without additional protection (IP allowlist or VPN) in production.
- Set `MOCK_MODE=false` and a real `OPENAI_API_KEY` only when ready to incur real costs.
