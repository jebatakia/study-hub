const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/** Runs after express-validator chains; returns 400 with the first message. */
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array();
  next(ApiError.badRequest(errors[0].msg, errors.map((e) => ({ field: e.path, message: e.msg }))));
};
