import multer from 'multer';
import { env } from '../config/env.js';

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxFileSizeBytes,
    files: env.MAX_GALLERY_IMAGES,
    fields: 5,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error('Only JPEG, PNG and WebP images are allowed.');
      error.status = 422;
      error.code = 'INVALID_FILE_TYPE';
      return cb(error);
    }
    return cb(null, true);
  },
}).array('images', env.MAX_GALLERY_IMAGES);
