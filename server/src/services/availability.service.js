const { pool } = require('../config/db');
const seatModel = require('../models/seat.model');
const bookingModel = require('../models/booking.model');
const { overlaps, todayStr, nowTimeStr, toMinutes, fromMinutes } = require('../utils/time');

/**
 * Status of every seat of a space for one date + slot (FR-RT-01, FR-RT-04).
 *  - unavailable: disabled by the provider
 *  - occupied:    a checked-in booking overlaps the slot
 *  - reserved:    a confirmed booking overlaps the slot
 *  - for a slot that includes "now", a manual provider status (walk-in) also counts
 *  - otherwise available
 */
async function getSpaceAvailability(spaceId, date, start, end) {
  const seats = await seatModel.listBySpace(spaceId);
  const bookings = await bookingModel.activeForSpaceOnDate(spaceId, date);

  const isToday = date === todayStr();
  const nowMin = toMinutes(nowTimeStr());
  const slotIncludesNow = isToday && toMinutes(start) <= nowMin && nowMin < toMinutes(end);

  const result = seats.map((seat) => {
    let status = 'available';
    let bookingId = null;
    if (seat.status === 'unavailable') {
      status = 'unavailable';
    } else {
      const hits = bookings.filter((b) => b.seat_id === seat.seat_id && overlaps(start, end, b.start_time, b.end_time));
      if (hits.some((b) => b.status === 'checked_in')) status = 'occupied';
      else if (hits.length) status = 'reserved';
      else if (slotIncludesNow && (seat.status === 'occupied' || seat.status === 'reserved')) status = seat.status;
      bookingId = hits[0] ? hits[0].booking_id : null;
    }
    return { seat_id: seat.seat_id, seat_number: seat.seat_number, seat_status: seat.status, status, booking_id: bookingId };
  });

  const counts = result.reduce((acc, s) => ({ ...acc, [s.status]: (acc[s.status] || 0) + 1 }), {});
  return { date, start, end, seats: result, counts, free: counts.available || 0, total: result.length };
}

/** Current status of one seat "right now", used for the seat:updated event payload. */
async function getSeatStatusNow(seatId) {
  const seat = await seatModel.findById(seatId);
  if (!seat) return null;
  const nowMin = toMinutes(nowTimeStr());
  const start = fromMinutes(nowMin);
  const end = fromMinutes(Math.min(nowMin + 1, 24 * 60 - 1));
  const av = await getSpaceAvailability(seat.space_id, todayStr(), start, end);
  const s = av.seats.find((x) => x.seat_id === seat.seat_id);
  return { seat_id: seat.seat_id, space_id: seat.space_id, status: s ? s.status : seat.status };
}

/** Free seats right now for many spaces at once (FR-RT-03), returns { space_id: count } */
async function freeSeatsNow(spaceIds) {
  if (!spaceIds.length) return {};
  const today = todayStr();
  const now = nowTimeStr();
  const [rows] = await pool.query(
    `SELECT se.space_id, COUNT(*) AS free
     FROM seats se
     WHERE se.space_id IN (?) AND se.status = 'available'
       AND NOT EXISTS (
         SELECT 1 FROM bookings b
         WHERE b.seat_id = se.seat_id AND b.booking_date = ?
           AND b.status IN ('confirmed','checked_in')
           AND b.start_time <= ? AND b.end_time > ?)
     GROUP BY se.space_id`,
    [spaceIds, today, now, now]
  );
  const map = {};
  spaceIds.forEach((id) => { map[id] = 0; });
  rows.forEach((r) => { map[r.space_id] = Number(r.free); });
  return map;
}

module.exports = { getSpaceAvailability, getSeatStatusNow, freeSeatsNow };
