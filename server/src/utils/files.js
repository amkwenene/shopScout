import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

export async function ensureUploadDir() {
  await fs.mkdir(env.uploadDir, { recursive: true });
}

function toAbsoluteUploadPath(url) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return null;
  const filename = path.basename(url);
  if (!filename || filename === '.' || filename === '..') return null;
  const absolute = path.resolve(env.uploadDir, filename);
  const root = path.resolve(env.uploadDir) + path.sep;
  if (!absolute.startsWith(root)) return null;
  return absolute;
}

/**
 * Removes uploaded files that are no longer referenced by any product.
 * Failures are swallowed: orphaned files are harmless and must never break a
 * successful product mutation.
 */
export async function cleanupUnusedUploads(urls) {
  const unique = [...new Set((urls || []).filter((url) => typeof url === 'string' && url.startsWith('/uploads/')))];
  for (const url of unique) {
    const absolute = toAbsoluteUploadPath(url);
    if (!absolute) continue;
    try {
      // eslint-disable-next-line no-await-in-loop
      const references = await prisma.product.count({
        where: { OR: [{ image: url }, { images: { some: { url } } }] },
      });
      if (references === 0) {
        // eslint-disable-next-line no-await-in-loop
        await fs.unlink(absolute);
      }
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        console.error(`Could not remove unused upload ${url}:`, error.message);
      }
    }
  }
}
