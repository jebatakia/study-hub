const bcrypt = require('bcrypt');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const userModel = require('../models/user.model');
const { BCRYPT_COST } = require('./auth.controller');

const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

// FR-UM-06
const updateMe = asyncHandler(async (req, res) => {
  const { name, current_password, new_password } = req.body;
  const fields = {};
  if (name) fields.name = name;
  if (new_password) {
    const hash = await userModel.findPasswordHash(req.user.user_id);
    if (!(await bcrypt.compare(current_password || '', hash))) {
      throw ApiError.badRequest('Current password is wrong');
    }
    fields.password = await bcrypt.hash(new_password, BCRYPT_COST);
  }
  const user = await userModel.update(req.user.user_id, fields);
  res.json({ user, message: 'Profile updated' });
});

module.exports = { getMe, updateMe };
