const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const spaceModel = require('../models/space.model');
const seatModel = require('../models/seat.model');
const reviewModel = require('../models/review.model');
const { pool } = require('../config/db');
const { getSpaceAvailability, freeSeatsNow } = require('../services/availability.service');
const { todayStr, nowTimeStr, toMinutes, fromMinutes, normTime } = require('../utils/time');

async function withFreeNow(spaces) {
  const free = await freeSeatsNow(spaces.map((s) => s.space_id));
  return spaces.map((s) => ({ ...s, free_now: free[s.space_id] || 0 }));
}

function pickSpaceBody(body) {
  return {
    name: body.name,
    location: body.location,
    description: body.description,
    open_time: normTime(body.open_time),
    close_time: normTime(body.close_time),
    price_per_hour: body.price_per_hour !== undefined ? Number(body.price_per_hour) : 0,
    facilities: Array.isArray(body.facilities) ? body.facilities.map((f) => String(f).trim()).filter(Boolean) : [],
  };
}

/** Load a space and check the caller owns it (or is admin). */
async function loadOwnedSpace(req) {
  const space = await spaceModel.findById(req.params.id);
  if (!space) throw ApiError.notFound('Study space not found');
  if (req.user.role !== 'admin' && space.owner_id !== req.user.user_id) {
    throw ApiError.forbidden('You can only manage your own study spaces');
  }
  return space;
}

// FR-SP-03, FR-SP-04, FR-RT-03, FR-SP-07
const listSpaces = asyncHandler(async (req, res) => {
  const { q, location, min_free, sort } = req.query;
  let spaces = await withFreeNow(await spaceModel.list({ q, location }));
  if (min_free) spaces = spaces.filter((s) => s.free_now >= Number(min_free));
  if (sort === 'rating') spaces.sort((a, b) => b.avg_rating - a.avg_rating);
  if (sort === 'free') spaces.sort((a, b) => b.free_now - a.free_now);
  if (sort === 'price') spaces.sort((a, b) => a.price_per_hour - b.price_per_hour);
  res.json({ spaces });
});

// Provider's own spaces
const listMySpaces = asyncHandler(async (req, res) => {
  const spaces = await withFreeNow(await spaceModel.list({ ownerId: req.user.user_id }));
  res.json({ spaces });
});

// FR-SP-05
const getSpace = asyncHandler(async (req, res) => {
  const space = await spaceModel.findById(req.params.id);
  if (!space) throw ApiError.notFound('Study space not found');
  const [[withFree], seats, reviews] = await Promise.all([
    withFreeNow([space]),
    seatModel.listBySpace(space.space_id),
    reviewModel.listBySpace(space.space_id),
  ]);
  res.json({ space: withFree, seats, reviews });
});

// FR-SP-01
const createSpace = asyncHandler(async (req, res) => {
  const space = await spaceModel.create({ ...pickSpaceBody(req.body), owner_id: req.user.user_id });
  // Optional: create N seats right away (e.g. "A1".."A10")
  const seatCount = Math.min(Number(req.body.initial_seats) || 0, 200);
  for (let i = 1; i <= seatCount; i += 1) {
    const row = String.fromCharCode(65 + Math.floor((i - 1) / 8));
    await seatModel.create(space.space_id, `${row}${((i - 1) % 8) + 1}`);
  }
  res.status(201).json({ space: await spaceModel.findById(space.space_id) });
});

// FR-SP-02
const updateSpace = asyncHandler(async (req, res) => {
  const space = await loadOwnedSpace(req);
  const updated = await spaceModel.update(space.space_id, pickSpaceBody(req.body));
  res.json({ space: updated });
});

// FR-SP-02, FR-SP-06 (seats and their bookings are removed by ON DELETE CASCADE)
const deleteSpace = asyncHandler(async (req, res) => {
  const space = await loadOwnedSpace(req);
  await spaceModel.remove(space.space_id);
  res.json({ message: 'Study space deleted' });
});

// FR-RT-04
const getAvailability = asyncHandler(async (req, res) => {
  const space = await spaceModel.findById(req.params.id);
  if (!space) throw ApiError.notFound('Study space not found');
  const date = req.query.date || todayStr();
  let start = req.query.start ? normTime(req.query.start) : null;
  let end = req.query.end ? normTime(req.query.end) : null;
  if (!start || !end) {
    // Default: the current minute ("right now")
    const nowMin = toMinutes(nowTimeStr());
    start = fromMinutes(nowMin);
    end = fromMinutes(Math.min(nowMin + 1, 24 * 60 - 1));
  }
  if (toMinutes(start) >= toMinutes(end)) throw ApiError.badRequest('End time must be after start time');
  res.json(await getSpaceAvailability(space.space_id, date, start, end));
});

// FR-ST-01
const addSeat = asyncHandler(async (req, res) => {
  const space = await loadOwnedSpace(req);
  const seatNumber = req.body.seat_number.trim().toUpperCase();
  const [dupe] = await pool.query('SELECT seat_id FROM seats WHERE space_id = ? AND seat_number = ?', [space.space_id, seatNumber]);
  if (dupe.length) throw ApiError.conflict(`Seat ${seatNumber} already exists in this space`);
  const seat = await seatModel.create(space.space_id, seatNumber, req.body.status || 'available');
  res.status(201).json({ seat });
});

module.exports = {
  listSpaces, listMySpaces, getSpace, createSpace, updateSpace, deleteSpace, getAvailability, addSeat, loadOwnedSpace,
};
