const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const userModel = require('../models/user.model');

/** Verify the Bearer JWT and set req.user. */
async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw ApiError.unauthorized();
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw ApiError.unauthorized('Session expired, please log in again');
    }
    const user = await userModel.findById(payload.id);
    if (!user) throw ApiError.unauthorized();
    if (!user.is_active) throw ApiError.forbidden('This account has been deactivated');
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = auth;
