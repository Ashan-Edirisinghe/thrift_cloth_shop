// Owner: Dev 1 (minimal version). Usage: roleGuard('admin')
const { AppError } = require('./errorHandler');

module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    throw new AppError('You do not have permission to do this', 403, 'FORBIDDEN');
  }
  next();
};
