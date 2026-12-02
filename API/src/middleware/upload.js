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
});

module.exports = { uploadPhotos: upload.array('photos', MAX_PHOTOS), MAX_PHOTOS };
