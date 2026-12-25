const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const reviewModel = require('../models/review.model');
const spaceModel = require('../models/space.model');
const bookingModel = require('../models/booking.model');
const { pool } = require('../config/db');

const listForSpace = asyncHandler(async (req, res) => {
  res.json({ reviews: await reviewModel.listBySpace(req.params.id) });
});

// Can the logged-in student review this space? (used by the review form)
const eligibility = asyncHandler(async (req, res) => {
  const canReview = req.user.role === 'student' && (await bookingModel.hasCompletedAtSpace(req.user.user_id, req.params.id));
  const [rows] = await pool.query('SELECT review_id FROM reviews WHERE user_id = ? AND space_id = ?', [req.user.user_id, req.params.id]);
  res.json({ can_review: canReview, review_id: rows[0] ? rows[0].review_id : null });
});

// FR-RV-01, FR-RV-02, FR-RV-03
const createReview = asyncHandler(async (req, res) => {
  const space = await spaceModel.findById(req.params.id);
  if (!space) throw ApiError.notFound('Study space not found');
  if (!(await bookingModel.hasCompletedAtSpace(req.user.user_id, space.space_id))) {
    throw ApiError.forbidden('You can review a space after completing a booking there');
  }
  const [existing] = await pool.query('SELECT review_id FROM reviews WHERE user_id = ? AND space_id = ?', [req.user.user_id, space.space_id]);
  if (existing.length) throw ApiError.conflict('You have already reviewed this space. Edit your review instead.');
  const review = await reviewModel.create({
    user_id: req.user.user_id, space_id: space.space_id, rating: req.body.rating, comment: req.body.comment,
  });
  res.status(201).json({ review });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await reviewModel.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (review.user_id !== req.user.user_id) throw ApiError.forbidden('You can only edit your own review');
  res.json({ review: await reviewModel.update(review.review_id, req.body) });
});

// Owner deletes own review; Admin deletes abusive reviews (FR-RV-05)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await reviewModel.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (review.user_id !== req.user.user_id && req.user.role !== 'admin') throw ApiError.forbidden();
  await reviewModel.remove(review.review_id);
  res.json({ message: 'Review deleted' });
});

module.exports = { listForSpace, eligibility, createReview, updateReview, deleteReview };
