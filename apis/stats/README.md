# Analytics/Reporting API (Template #10 — Bryt Ma Tech UG)

A lightweight event-tracking and reporting service — clients send events
(page views, purchases, signups, any custom event), this API aggregates
them into summaries, time series, and top-value breakdowns. Think a small,
self-hosted slice of Mixpanel/PostHog, scoped to what most client projects
actually need.

Stack: Node.js, Express, SQLite.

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
| POST | /events | `x-api-key` | Track one event |
| POST | /events/batch | `x-api-key` | Track up to 500 events in one call (recommended for volume) |
| GET | /events?event_name=&user_id=&from=&to=&limit= | `x-api-key` | Raw event export/debugging |
| GET | /reports/summary?event_name=&from=&to= | `x-api-key` | Total events, unique users, breakdown by event type |
| GET | /reports/timeseries?event_name=&interval=day\|hour&from=&to= | `x-api-key` | Time-bucketed counts, for charting |
| GET | /reports/top-properties?event_name=&property_key=&limit= | `x-api-key` | Most common values for a property (e.g. top pages viewed) |

### Tracking an event
```json
POST /events
{
  "event_name": "purchase",
  "user_id": "user_123",
  "properties": { "amount": 50, "plan": "pro" },
  "occurred_at": "2026-09-21T15:00:00"
}
```
`user_id`, `properties`, and `occurred_at` are all optional — `occurred_at`
defaults to now if omitted, which covers real-time tracking; pass it
explicitly when backfilling historical data (as the test batch above does).

## Customizing per client
- **Dashboards**: this API returns data, not charts — pair it with the AI-wrapper or CRUD templates' frontend, or feed `/reports/timeseries` straight into any charting library on a client's dashboard.
- **Retention/cohort analysis**: not built in — for "% of users who did X then Y within N days" style reports, add a dedicated query joining `events` against itself by `user_id`, since that's genuinely bespoke per client's funnel.
- **Data retention**: for high-volume clients, add a scheduled job to archive or delete `events` older than N days to keep the SQLite file size manageable, or migrate to Postgres/ClickHouse at real scale.
- **Real-time alerts**: add a check after event insertion (e.g. "notify if `purchase` count drops below X in an hour") and wire it to the Notifications API template.

## Testing
Import `postman_collection.json` into Postman, or:
```bash
curl -X POST http://localhost:4010/events \
  -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"event_name":"signup","user_id":"user_1","properties":{"plan":"free"}}'

curl "http://localhost:4010/reports/summary" -H "x-api-key: YOUR_KEY"
```
