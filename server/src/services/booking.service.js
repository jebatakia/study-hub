const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');
const bookingModel = require('../models/booking.model');
const seatModel = require('../models/seat.model');
const { emitSeatUpdate } = require('../config/socket');
const { getSeatStatusNow } = require('./availability.service');
const { toMinutes, normTime, todayStr, addDays, toDate, nowDateTimeStr } = require('../utils/time');

const MIN_MINUTES = 30;
const MAX_MINUTES = 240;
const MAX_DAYS_AHEAD = 7;
const CHECKIN_BEFORE_MIN = 10;
const CHECKIN_AFTER_MIN = 15;

/** Push the seat's new live status to everyone viewing its space. */
async function notifySeat(seatId) {
  try {
    const s = await getSeatStatusNow(seatId);
    if (s) emitSeatUpdate(s.space_id, { seat_id: s.seat_id, status: s.status });
  } catch (err) {
    console.error('notifySeat failed', err.message);
  }
}

/** Create a booking with all FR-BK rules, inside a transaction (NFR-04, NFR-13). */
async function createBooking(userId, { seat_id, booking_date, start_time, end_time }) {
  const start = normTime(start_time);
  const end = normTime(end_time);
  const date = booking_date;

  const seat = await seatModel.findById(seat_id);
  if (!seat) throw ApiError.notFound('Seat not found');
  const [spaces] = await pool.query('SELECT * FROM study_spaces WHERE space_id = ?', [seat.space_id]);
  const space = spaces[0];

  // FR-BK-05: duration and how far ahead
  const duration = toMinutes(end) - toMinutes(start);
  if (duration <= 0) throw ApiError.badRequest('End time must be after start time');
  if (duration < MIN_MINUTES || duration > MAX_MINUTES) {
    throw ApiError.badRequest('A booking must be between 30 minutes and 4 hours long');
  }
  const today = todayStr();
  if (date < today) throw ApiError.badRequest('You cannot book a time in the past');
  if (date > addDays(today, MAX_DAYS_AHEAD)) throw ApiError.badRequest('You can book at most 7 days ahead');

  // FR-BK-02: not in the past, inside opening hours
  if (toDate(date, start) < new Date(Date.now() - 60 * 1000)) {
    throw ApiError.badRequest('You cannot book a time in the past');
  }
  if (toMinutes(start) < toMinutes(space.open_time) || toMinutes(end) > toMinutes(space.close_time)) {
    throw ApiError.badRequest(
      `The slot must be inside opening hours (${space.open_time.slice(0, 5)} - ${space.close_time.slice(0, 5)})`
    );
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Lock the seat row so two students cannot book it at the same moment.
    const [lockedSeat] = await conn.query('SELECT seat_id, status FROM seats WHERE seat_id = ? FOR UPDATE', [seat_id]);
    if (!lockedSeat[0]) throw ApiError.notFound('Seat not found');
    if (lockedSeat[0].status === 'unavailable') throw ApiError.conflict('Seat no longer available');

    // FR-BK-03: seat clash
    const [seatClash] = await conn.query(
      `SELECT COUNT(*) AS clashes FROM bookings
       WHERE seat_id = ? AND booking_date = ? AND status IN ('confirmed','checked_in')
         AND start_time < ? AND end_time > ?`,
      [seat_id, date, end, start]
    );
    if (Number(seatClash[0].clashes) > 0) {
      throw ApiError.conflict('Seat no longer available', { reason: 'seat_taken' });
    }

    // FR-BK-04: student's own clash
    const [ownClash] = await conn.query(
      `SELECT b.booking_id, b.booking_date, b.start_time, b.end_time, se.seat_number, sp.name AS space_name
       FROM bookings b JOIN seats se ON se.seat_id = b.seat_id JOIN study_spaces sp ON sp.space_id = se.space_id
       WHERE b.user_id = ? AND b.booking_date = ? AND b.status IN ('confirmed','checked_in')
         AND b.start_time < ? AND b.end_time > ? LIMIT 1`,
      [userId, date, end, start]
    );
    if (ownClash[0]) {
      const c = ownClash[0];
      throw ApiError.conflict(
        `You already have a booking at this time: ${c.space_name}, seat ${c.seat_number}, ` +
          `${c.start_time.slice(0, 5)} - ${c.end_time.slice(0, 5)}`,
        { reason: 'own_clash', booking: c }
      );
    }

    const [result] = await conn.query(
      'INSERT INTO bookings (user_id, seat_id, booking_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
      [userId, seat_id, date, start, end]
    );
    await conn.commit();

    const booking = await bookingModel.findById(result.insertId);
    notifySeat(seat_id);
    return booking;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function getOwnBooking(userId, bookingId) {
  const booking = await bookingModel.findById(bookingId);
  if (!booking) throw ApiError.notFound('Booking not found');
  if (booking.user_id !== userId) throw ApiError.forbidden('This is not your booking');
  return booking;
}

/** FR-BK-07 */
async function cancelBooking(userId, bookingId) {
  const b = await getOwnBooking(userId, bookingId);
  if (b.status !== 'confirmed') throw ApiError.badRequest('Only a confirmed booking can be cancelled');
  if (toDate(b.booking_date, b.start_time) <= new Date()) {
    throw ApiError.badRequest('This booking has already started and cannot be cancelled');
  }
  await bookingModel.updateStatus(b.booking_id, 'cancelled');
  notifySeat(b.seat_id);
  return bookingModel.findById(b.booking_id);
}

/** FR-BK-08 */
async function checkIn(userId, bookingId) {
  const b = await getOwnBooking(userId, bookingId);
  if (b.status !== 'confirmed') throw ApiError.badRequest('Only a confirmed booking can be checked in');
  const start = toDate(b.booking_date, b.start_time).getTime();
  const now = Date.now();
  if (now < start - CHECKIN_BEFORE_MIN * 60000 || now > start + CHECKIN_AFTER_MIN * 60000) {
    throw ApiError.badRequest('Check-in is open from 10 minutes before to 15 minutes after the start time');
  }
  await bookingModel.updateStatus(b.booking_id, 'checked_in', { checked_in_at: nowDateTimeStr() });
  await seatModel.setStatus(b.seat_id, 'occupied');
  notifySeat(b.seat_id);
  return bookingModel.findById(b.booking_id);
}

/** FR-BK-10 (early check-out) */
async function checkOut(userId, bookingId) {
  const b = await getOwnBooking(userId, bookingId);
  if (b.status !== 'checked_in') throw ApiError.badRequest('You can only check out after checking in');
  await bookingModel.updateStatus(b.booking_id, 'completed', { checked_out_at: nowDateTimeStr() });
  await seatModel.setStatus(b.seat_id, 'available');
  notifySeat(b.seat_id);
  return bookingModel.findById(b.booking_id);
}

module.exports = { createBooking, cancelBooking, checkIn, checkOut, notifySeat };
