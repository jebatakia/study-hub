const ApiError = require('../utils/ApiError');

/** allowRoles('provider', 'admin') */
const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
  next();
};

module.exports = { allowRoles };
