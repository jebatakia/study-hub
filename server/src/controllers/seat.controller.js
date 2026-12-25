const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const seatModel = require('../models/seat.model');
const bookingModel = require('../models/booking.model');
const { pool } = require('../config/db');
const { notifySeat } = require('../services/booking.service');
const { emitSeatUpdate } = require('../config/socket');
const { todayStr, nowTimeStr } = require('../utils/time');

async function loadOwnedSeat(req) {
  const seat = await seatModel.findById(req.params.id);
  if (!seat) throw ApiError.notFound('Seat not found');
  if (req.user.role !== 'admin' && seat.owner_id !== req.user.user_id) {
    throw ApiError.forbidden('You can only manage seats in your own spaces');
  }
  return seat;
}

// FR-ST-02, FR-ST-04
const updateSeat = asyncHandler(async (req, res) => {
  const seat = await loadOwnedSeat(req);
  const fields = {};
  if (req.body.seat_number !== undefined) {
    const num = req.body.seat_number.trim().toUpperCase();
    if (num !== seat.seat_number) {
      const [dupe] = await pool.query('SELECT seat_id FROM seats WHERE space_id = ? AND seat_number = ?', [seat.space_id, num]);
      if (dupe.length) throw ApiError.conflict(`Seat ${num} already exists in this space`);
      fields.seat_number = num;
    }
  }
  if (req.body.status !== undefined) fields.status = req.body.status;
  const updated = await seatModel.update(seat.seat_id, fields);
  await notifySeat(seat.seat_id);
  res.json({ seat: updated });
});

// FR-ST-02, UC-11 alt 4a: warn when the seat has future bookings
const deleteSeat = asyncHandler(async (req, res) => {
  const seat = await loadOwnedSeat(req);
  const future = await bookingModel.countFutureForSeat(seat.seat_id, todayStr(), nowTimeStr());
  if (future > 0 && req.query.force !== 'true') {
    throw ApiError.conflict(
      `Seat ${seat.seat_number} has ${future} upcoming booking(s). Deleting it will cancel them.`,
      { reason: 'has_future_bookings', count: future }
    );
  }
  await seatModel.remove(seat.seat_id);
  emitSeatUpdate(seat.space_id, { seat_id: seat.seat_id, status: 'deleted' });
  res.json({ message: 'Seat deleted', cancelled_bookings: future });
});

module.exports = { updateSeat, deleteSeat };
