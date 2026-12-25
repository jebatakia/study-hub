const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const userModel = require('../models/user.model');

const BCRYPT_COST = 10; // NFR-05

function signToken(user) {
  return jwt.sign({ id: user.user_id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h', // NFR-06
  });
}

// FR-UM-01, FR-UM-02
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await userModel.findByEmailWithPassword(email)) {
    throw ApiError.conflict('An account with this email already exists');
  }
  const hash = await bcrypt.hash(password, BCRYPT_COST);
  const user = await userModel.create({ name, email, password: hash, role });
  res.status(201).json({ token: signToken(user), user });
});

// FR-UM-03
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const row = await userModel.findByEmailWithPassword(email);
  if (!row || !(await bcrypt.compare(password, row.password))) {
    throw ApiError.unauthorized('Wrong email or password');
  }
  if (!row.is_active) throw ApiError.forbidden('This account has been deactivated');
  const user = await userModel.findById(row.user_id);
  res.json({ token: signToken(user), user });
});

module.exports = { register, login, BCRYPT_COST };
