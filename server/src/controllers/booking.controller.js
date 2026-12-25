const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const bookingModel = require('../models/booking.model');
const bookingService = require('../services/booking.service');
const { todayStr, toDate } = require('../utils/time');

// FR-BK-01..05, FR-BK-11
const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user.user_id, req.body);
  res.status(201).json({ booking, message: 'Booking confirmed' });
});

// FR-DB-01, FR-DB-02: upcoming = confirmed/checked_in that have not ended; history = the rest
const myBookings = asyncHandler(async (req, res) => {
  const all = await bookingModel.listByUser(req.user.user_id);
  const now = new Date();
  const upcoming = all
    .filter((b) => ['confirmed', 'checked_in'].includes(b.status) && toDate(b.booking_date, b.end_time) > now)
    .sort((a, b) => (a.booking_date + a.start_time).localeCompare(b.booking_date + b.start_time));
  const history = all.filter((b) => !upcoming.includes(b));
  res.json({ upcoming, history });
});

const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingModel.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Booking not found');
  const isOwner = booking.user_id === req.user.user_id;
  const isProvider = req.user.role === 'provider' && booking.owner_id === req.user.user_id;
  if (!isOwner && !isProvider && req.user.role !== 'admin') throw ApiError.forbidden();
  res.json({ booking });
});

const cancel = asyncHandler(async (req, res) => {
  res.json({ booking: await bookingService.cancelBooking(req.user.user_id, Number(req.params.id)), message: 'Booking cancelled' });
});

const checkIn = asyncHandler(async (req, res) => {
  res.json({ booking: await bookingService.checkIn(req.user.user_id, Number(req.params.id)), message: 'Checked in' });
});

const checkOut = asyncHandler(async (req, res) => {
  res.json({ booking: await bookingService.checkOut(req.user.user_id, Number(req.params.id)), message: 'Checked out' });
});

// FR-DB-04: bookings for the provider's own spaces (today and upcoming by default)
const providerBookings = asyncHandler(async (req, res) => {
  const range = req.query.range || 'upcoming';
  const fromDate = range === 'all' ? null : todayStr();
  let bookings = await bookingModel.listForOwner(req.user.user_id, {
    fromDate,
    spaceId: req.query.space_id ? Number(req.query.space_id) : null,
  });
  if (range === 'today') bookings = bookings.filter((b) => b.booking_date === todayStr());
  res.json({ bookings });
});

module.exports = { createBooking, myBookings, getBooking, cancel, checkIn, checkOut, providerBookings };
