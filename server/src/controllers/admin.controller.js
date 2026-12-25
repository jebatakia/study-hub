const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const userModel = require('../models/user.model');
const reviewModel = require('../models/review.model');
const { pool } = require('../config/db');
const { todayStr } = require('../utils/time');

// FR-DB-05
const stats = asyncHandler(async (req, res) => {
  const [[users]] = await pool.query(
    `SELECT COUNT(*) AS total, SUM(role = 'student') AS students, SUM(role = 'provider') AS providers FROM users`
  );
  const [[spaces]] = await pool.query('SELECT COUNT(*) AS total FROM study_spaces');
  const [[seats]] = await pool.query('SELECT COUNT(*) AS total FROM seats');
  const [[bookings]] = await pool.query(
    `SELECT COUNT(*) AS total FROM bookings WHERE booking_date = ? AND status <> 'cancelled'`,
    [todayStr()]
  );
  res.json({
    users: Number(users.total),
    students: Number(users.students || 0),
    providers: Number(users.providers || 0),
    spaces: Number(spaces.total),
    seats: Number(seats.total),
    bookings_today: Number(bookings.total),
  });
});

// FR-UM-07
const listUsers = asyncHandler(async (req, res) => {
  res.json({ users: await userModel.list({ q: req.query.q, role: req.query.role }) });
});

async function setActive(req, res, active) {
  const user = await userModel.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (user.user_id === req.user.user_id) throw ApiError.badRequest('You cannot change your own account status');
  res.json({ user: await userModel.update(user.user_id, { is_active: active }) });
}

const deactivateUser = asyncHandler((req, res) => setActive(req, res, false));
const activateUser = asyncHandler((req, res) => setActive(req, res, true));

const listReviews = asyncHandler(async (req, res) => {
  res.json({ reviews: await reviewModel.listAll() });
});

module.exports = { stats, listUsers, deactivateUser, activateUser, listReviews };
