// Owner: Dev 1 (from the development plan, plus upload and database errors)
class AppError extends Error {
  constructor(message, statusCode, code = 'SERVER_ERROR', details = []) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

const toAppError = (err) => {
  if (err instanceof AppError) return err;
  if (err.name === 'MulterError') {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return new AppError(
      tooBig ? 'Each photo must be 5 MB or smaller' : `Photo upload rejected: ${err.message}`,
      tooBig ? 413 : 400,
      tooBig ? 'PHOTO_TOO_LARGE' : 'UPLOAD_ERROR'
    );
  }
  if (err.type === 'entity.parse.failed') return new AppError('Request body is not valid JSON', 400, 'INVALID_JSON');
  if (err.name === 'ValidationError' || err.name === 'CastError') return new AppError(err.message, 400, 'VALIDATION_ERROR');
  if (err.code === 11000) return new AppError('That record already exists', 409, 'DUPLICATE');

  // Other request problems raised by Express itself (e.g. 413 body too large)
  const status = err.statusCode || err.status;
  if (status >= 400 && status < 500) return new AppError(err.message, status, 'BAD_REQUEST');

  // Unknown failure: log the cause, but do not show internals to the caller.
  console.error(err);
  return new AppError('An unexpected error occurred', 500, 'INTERNAL_SERVER_ERROR');
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const { statusCode, code, message, details } = toAppError(err);
  res.status(statusCode).json({ success: false, error: { code, message, details } });
};

module.exports = { AppError, errorHandler };
