// api/src/middleware/roleGuard.js
const { AppError } = require('./errorHandler');

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(new AppError('Access denied: insufficient permissions', 403, 'FORBIDDEN'));
  }
  next();
};

module.exports = authorize;