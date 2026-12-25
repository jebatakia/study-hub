const cron = require('node-cron');
const { pool } = require('../config/db');
const { notifySeat } = require('../services/booking.service');
const { todayStr, nowTimeStr, nowDateTimeStr } = require('../utils/time');

/**
 * Runs every minute:
 *  - FR-BK-09: confirmed bookings with no check-in 15 min after start -> no_show
 *  - FR-BK-10: checked-in bookings past their end time -> completed
 * Seats are freed and the change is pushed to open seat maps.
 */
async function runBookingStatusJob() {
  const today = todayStr();
  const now = nowTimeStr();

  const [noShows] = await pool.query(
    `SELECT booking_id, seat_id FROM bookings
     WHERE status = 'confirmed'
       AND (booking_date < ? OR (booking_date = ? AND ADDTIME(start_time, '00:15:00') < ?))`,
    [today, today, now]
  );
  const [finished] = await pool.query(
    `SELECT booking_id, seat_id FROM bookings
     WHERE status = 'checked_in' AND (booking_date < ? OR (booking_date = ? AND end_time <= ?))`,
    [today, today, now]
  );

  if (noShows.length) {
    await pool.query(`UPDATE bookings SET status = 'no_show' WHERE booking_id IN (?)`, [noShows.map((b) => b.booking_id)]);
  }
  if (finished.length) {
    await pool.query(
      `UPDATE bookings SET status = 'completed', checked_out_at = ? WHERE booking_id IN (?)`,
      [nowDateTimeStr(), finished.map((b) => b.booking_id)]
    );
  }

  const seatIds = [...new Set([...noShows, ...finished].map((b) => b.seat_id))];
  if (seatIds.length) {
    // Free seats that were set by a booking (keep provider's 'unavailable').
    await pool.query(
      `UPDATE seats SET status = 'available' WHERE seat_id IN (?) AND status IN ('occupied','reserved')
         AND NOT EXISTS (SELECT 1 FROM bookings b WHERE b.seat_id = seats.seat_id AND b.status = 'checked_in')`,
      [seatIds]
    );
    seatIds.forEach((id) => notifySeat(id));
  }
  return { noShows: noShows.length, completed: finished.length };
}

function startBookingStatusJob() {
  cron.schedule('* * * * *', () => {
    runBookingStatusJob().catch((err) => console.error('bookingStatus job failed:', err.message));
  });
  console.log('Booking status job scheduled (every minute)');
}

module.exports = { startBookingStatusJob, runBookingStatusJob };
