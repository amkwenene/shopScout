import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileTypeFromBuffer } from 'file-type';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ensureUploadDir } from '../utils/files.js';

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const uploadProductImages = asyncHandler(async (req, res) => {
  const files = req.files;
  if (!Array.isArray(files) || files.length === 0) {
    throw ApiError.badRequest('Choose at least one image to upload.');
  }

  // Validate every file's real content type before writing anything to disk.
  const inspected = [];
  for (const file of files) {
    let detected;
    try {
      // eslint-disable-next-line no-await-in-loop
      detected = await fileTypeFromBuffer(file.buffer);
    } catch {
      detected = undefined;
    }
    if (!detected || !ALLOWED_TYPES[detected.mime]) {
      throw ApiError.unprocessable('One or more files are not valid JPEG, PNG or WebP images.');
    }
    inspected.push({ file, ext: ALLOWED_TYPES[detected.mime] });
  }

  await ensureUploadDir();

  const written = [];
  try {
    for (const { file, ext } of inspected) {
      const filename = `${Date.now()}-${randomUUID()}.${ext}`;
      // eslint-disable-next-line no-await-in-loop
      await fs.writeFile(path.join(env.uploadDir, filename), file.buffer, { flag: 'wx' });
      written.push({
        url: `/uploads/${filename}`,
        filename,
        size: file.size,
        mimetype: file.mimetype,
        originalName: file.originalname,
      });
    }
  } catch (error) {
    await Promise.all(written.map((item) => fs.unlink(path.join(env.uploadDir, item.filename)).catch(() => {})));
    throw error;
  }

  res.status(201).json({ success: true, data: { files: written } });
});
