# Booking/Scheduling API (Template #8 — Bryt Ma Tech UG)

Appointment booking with real conflict prevention (no double-booking, including
partial overlaps) and an availability endpoint that computes free slots from
configurable business hours minus existing bookings.

Stack: Node.js, Express, SQLite, dayjs.

## Concepts
- **Resources** — whatever is being booked: a staff member, a room, a chair. Each resource has its own independent schedule.
- **Services** — what's being done, and how long it takes (duration drives both booking end-time calculation and slot generation).
- **Bookings** — tie a resource + service + customer + start time together. End time is derived automatically from the service's duration.

## Setup
```bash
npm install
cp .env.example .env    # set API_KEY, adjust business hours
node server.js
```

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /health | No | Health check |
| POST | /resources | `x-api-key` | Add a bookable resource |
| GET | /resources | `x-api-key` | List resources |
| POST | /services | `x-api-key` | Add a service (name, duration, price) |
| GET | /services | `x-api-key` | List services |
| GET | /bookings/availability?resource_id=&service_id=&date= | `x-api-key` | Free slots for that resource/date/service |
| POST | /bookings | `x-api-key` | Create a booking (rejects any overlap — see below) |
| GET | /bookings?resource_id=&date=&status= | `x-api-key` | List/filter bookings |
| GET | /bookings/:reference | `x-api-key` | Get one booking |
| PATCH | /bookings/:reference/cancel | `x-api-key` | Cancel (frees the slot immediately) |

## How conflict prevention works
`POST /bookings` is the authoritative guard: before inserting, it checks every
existing **confirmed** booking on that resource for any time overlap — not just
exact matches. A new booking from 10:15–10:45 is rejected if an existing one
runs 10:00–10:30, even though the start times differ. Cancelling a booking
immediately frees its slot for rebooking. The `/availability` endpoint is a
convenience for clients to see open slots up front, but the real safety check
always happens again at creation time (protects against two people booking
the same free slot they both saw a moment apart).

## Customizing per client
- **Per-resource business hours**: currently one global `BUSINESS_START`/`BUSINESS_END` in `.env` — for a clinic with different staff hours, add a `working_hours` column to `resources` and read it in `utils/scheduling.js` instead of the env vars.
- **Buffer time between bookings**: add a `BUFFER_MINUTES` and extend the conflict window in `hasConflict()`/`getAvailability()` by that amount on each side.
- **Reminders**: wire booking creation to the Notifications API template — send an SMS/email confirmation right after a successful `POST /bookings`.
- **Recurring bookings**: not built in — for a weekly recurring slot, loop `POST /bookings` client-side with computed dates, or add a `recurrence_rule` field and a generation job.

## Testing
Import `postman_collection.json` into Postman, or:
```bash
curl -X POST http://localhost:4008/bookings \
  -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"resource_id":1,"service_id":1,"start_time":"2026-10-05T10:00:00","customer_name":"John Doe"}'
```
