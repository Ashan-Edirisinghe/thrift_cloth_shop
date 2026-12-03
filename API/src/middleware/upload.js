// Owner: Dev 5 - multi-photo upload (FR-4.1)
const multer = require('multer');
const { AppError } = require('./errorHandler');

const MAX_PHOTOS = 6;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Photos stay in memory until the form passes validation, so a rejected form
// never leaves stray files in uploads/.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_PHOTOS },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new AppError('Only JPG, PNG or WebP photos are allowed', 400, 'INVALID_PHOTO'));
  }
}).array('photos', MAX_PHOTOS);

const UPLOAD_ERRORS = {
  LIMIT_FILE_SIZE: new AppError('Each photo must be 5 MB or smaller', 413, 'PHOTO_TOO_LARGE'),
  LIMIT_FILE_COUNT: new AppError(`An item can have at most ${MAX_PHOTOS} photos`, 400, 'TOO_MANY_PHOTOS')
};

// Turn upload problems into normal 4xx errors, so they do not show up as a 500.
const uploadPhotos = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err || err instanceof AppError) return next(err);
    next(UPLOAD_ERRORS[err.code] || new AppError('The photo upload could not be read', 400, 'UPLOAD_ERROR'));
  });
};

module.exports = { uploadPhotos, MAX_PHOTOS };
