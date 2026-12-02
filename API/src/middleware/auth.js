// Owner: Dev 1 (minimal version). Expects a token signed as { id, role }.
const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');

module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError('Please log in first', 401, 'UNAUTHENTICATED');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError('Your session is invalid or has expired', 401, 'INVALID_TOKEN');
  }
  req.user = { id: payload.id, role: payload.role };
  next();
};
