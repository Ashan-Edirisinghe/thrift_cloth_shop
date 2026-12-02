// Owner: Dev 5 - stores garment photos in API/uploads (replaces Cloudinary)
const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const { AppError } = require('../middleware/errorHandler');

const UPLOAD_DIR = path.join(__dirname, '../../uploads');

const baseUrl = () =>
  (process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, '');

// Look at the first bytes of the file: its name and claimed type can be faked.
const detectExtension = (buf) => {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return '.webp';
  return null;
};

exports.deletePhotos = async (photos = []) => {
  await Promise.all(photos.map(async ({ publicId }) => {
    if (!publicId) return;
    try {
      await fs.unlink(path.join(UPLOAD_DIR, path.basename(publicId)));
    } catch (err) {
      // A leftover file should not make the request fail.
      if (err.code !== 'ENOENT') console.error('Could not delete photo:', err.message);
    }
  }));
};

exports.savePhotos = async (files = []) => {
  const photos = files.map((file) => {
    const ext = detectExtension(file.buffer);
    if (!ext) throw new AppError(`"${file.originalname}" is not a real JPG, PNG or WebP photo`, 400, 'INVALID_PHOTO');
    const publicId = `${randomUUID()}${ext}`;
    return { publicId, url: `${baseUrl()}/uploads/${publicId}` };
  });

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const writes = await Promise.allSettled(
    photos.map((photo, i) => fs.writeFile(path.join(UPLOAD_DIR, photo.publicId), files[i].buffer))
  );
  const failed = writes.find((w) => w.status === 'rejected');
  if (failed) {
    await exports.deletePhotos(photos);
    throw failed.reason;
  }
  return photos;
};
