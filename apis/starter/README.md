# The Mother Template (#00 — Bryt Ma Tech UG)

This is the base skeleton every future client API should start from. It has
no business logic — it's the 20% of every API that's identical everywhere
(auth, error handling, logging, rate limiting, response shape) already
wired up and tested, so a new client project starts at "add the business
logic" instead of "set up Express from scratch."

Stack: Node.js, Express, Helmet, CORS, Morgan, JWT.

## What's already solved for you

| Piece | File | What it gives you |
|---|---|---|
| Consistent success shape | `utils/apiResponse.js` | Every response is `{ success: true, data: ... }` |
| Consistent error shape | `middleware/errorHandler.js` | Every error is `{ success: false, error: { message, details, request_id } }` — including unexpected crashes, never a raw stack trace leaked to a client |
| Clean error throwing | `utils/errors.js` | `throw new ApiError(404, 'Not found')` from anywhere; `asyncHandler()` wraps async routes so you never write try/catch again |
| Request tracing | `middleware/requestId.js` | Every request gets a UUID, returned as `X-Request-Id` and logged — when a client reports "it broke", ask for that ID and go straight to the log line |
| Two auth options | `middleware/auth/apiKeyAuth.js`, `middleware/auth/jwtAuth.js` | Shared-secret auth for simple integrations, or per-user JWT auth (pairs with Template #1) — pick per project |
| Security headers | Helmet, in `server.js` | Standard protections on by default |
| Rate limiting | `express-rate-limit`, in `server.js` | Configurable via `.env`, on by default |
| Env validation | `config/env.js` | Server refuses to start with a clear error if required `.env` values are missing, instead of failing mysteriously later |
| Graceful shutdown | `server.js` | In-flight requests finish before the process exits on SIGTERM |

## Setup
```bash
npm install
cp .env.example .env    # set API_KEY and JWT_SECRET
npm run dev              # nodemon, auto-restarts on change
# or: npm start
```

## Starting a new client project from this template
1. Copy this whole folder, rename it for the client/project.
2. **Delete `routes/examples.js`** and remove its line from `server.js` — it's a worked example, not a real feature.
3. Pick your auth: keep `apiKeyAuth` for simple server-to-server integrations, or wire in `jwtAuth` (and copy in Template #1's Auth API routes) if the project needs individual user accounts.
4. Add real feature routes under `routes/`, following the pattern in `routes/health.js` — use `sendSuccess()` for responses and `ApiError`/`asyncHandler` for errors.
5. Add a `db.js` if the project needs persistence — every one of Templates #1–#10 has a working SQLite setup you can copy in directly.
6. Update `SERVICE_NAME` in `.env`.

## How this connects to Templates #1–#10
Those ten are **complete, sellable products** — clone one directly when a
client needs exactly that (auth, payments, bookings, etc.). This template is
what you reach for when a client needs something **none of the ten quite
covers** — you get the same solid foundation those ten are built on, without
starting from a blank folder. In practice: most real client projects end up
being this Mother template plus pieces copied in from two or three of the
ten (e.g. a booking system copies in Auth's JWT pattern + Notifications for
reminders, built on this base).

## Testing
Every piece above is demonstrated live in `routes/examples.js` before you
delete it — API-key auth, JWT auth, a deliberate error, an async error, and
an unhandled crash, all producing the same clean response shape. Import
`postman_collection.json` into Postman to try them, or:
```bash
curl http://localhost:4000/health
curl http://localhost:4000/examples/api-key-protected -H "x-api-key: YOUR_KEY"
```
