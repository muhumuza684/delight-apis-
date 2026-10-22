const dayjs = require('dayjs');
const db = require('../db');

const BUSINESS_START = process.env.BUSINESS_START || '09:00';
const BUSINESS_END = process.env.BUSINESS_END || '17:00';
const SLOT_INTERVAL_MINUTES = parseInt(process.env.SLOT_INTERVAL_MINUTES || '30', 10);

/**
 * Returns available start times for a given resource/date/service, as an
 * array of ISO strings. Candidate slots are generated every SLOT_INTERVAL_MINUTES
 * within business hours, then any slot that would overlap an existing
 * confirmed booking (or run past business close) is excluded.
 */
function getAvailability({ resourceId, date, durationMinutes }) {
  const dayStart = dayjs(`${date}T${BUSINESS_START}`);
  const dayEnd = dayjs(`${date}T${BUSINESS_END}`);

  const existing = db
    .prepare(
      `SELECT start_time, end_time FROM bookings
       WHERE resource_id = ? AND status = 'confirmed'
       AND date(start_time) = ?`
    )
    .all(resourceId, date);

  const slots = [];
  let cursor = dayStart;

  while (cursor.add(durationMinutes, 'minute').isBefore(dayEnd) || cursor.add(durationMinutes, 'minute').isSame(dayEnd)) {
    const slotStart = cursor;
    const slotEnd = cursor.add(durationMinutes, 'minute');

    const overlaps = existing.some((b) => {
      const bStart = dayjs(b.start_time);
      const bEnd = dayjs(b.end_time);
      return slotStart.isBefore(bEnd) && slotEnd.isAfter(bStart);
    });

    if (!overlaps) {
      slots.push(slotStart.toISOString());
    }

    cursor = cursor.add(SLOT_INTERVAL_MINUTES, 'minute');
  }

  return slots;
}

/**
 * Checks whether a proposed [start, end) window conflicts with any existing
 * confirmed booking on the same resource. Used at booking-creation time as
 * the authoritative guard against double-booking (the availability endpoint
 * is a convenience for clients; this check is what actually prevents overlap).
 */
function hasConflict({ resourceId, startTime, endTime, excludeBookingId }) {
  const rows = db
    .prepare(
      `SELECT id, start_time, end_time FROM bookings
       WHERE resource_id = ? AND status = 'confirmed'
       ${excludeBookingId ? 'AND id != ?' : ''}`
    )
    .all(...(excludeBookingId ? [resourceId, excludeBookingId] : [resourceId]));

  const newStart = dayjs(startTime);
  const newEnd = dayjs(endTime);

  return rows.some((b) => {
    const bStart = dayjs(b.start_time);
    const bEnd = dayjs(b.end_time);
    return newStart.isBefore(bEnd) && newEnd.isAfter(bStart);
  });
}

module.exports = { getAvailability, hasConflict, BUSINESS_START, BUSINESS_END, SLOT_INTERVAL_MINUTES };
