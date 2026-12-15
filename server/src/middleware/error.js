import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { formatZodIssues } from './validate.js';

export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} was not found.`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, _next) {
  if (res.headersSent) return;

  let status = error.status || error.statusCode || 500;
  let message = error.message || 'Something went wrong on the server.';
  let errors = error.errors;

  if (error instanceof ZodError) {
    status = 422;
    message = 'Validation failed.';
    errors = formatZodIssues(error);
  } else if (error instanceof multer.MulterError) {
    status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 422;
    if (error.code === 'LIMIT_FILE_SIZE') message = `Each image must be ${env.MAX_FILE_SIZE_MB} MB or smaller.`;
    else if (error.code === 'LIMIT_FILE_COUNT') message = `You can upload up to ${env.MAX_GALLERY_IMAGES} images at a time.`;
    else if (error.code === 'LIMIT_UNEXPECTED_FILE') message = 'Unexpected file field. Use the "images" field for uploads.';
    else message = 'The image upload could not be processed.';
  } else if (error.code === 'P2002') {
    status = 409;
    const target = Array.isArray(error.meta?.target) ? error.meta.target.join(', ') : '';
    message = target.includes('email')
      ? 'An account with this email address already exists.'
      : target.includes('username')
        ? 'This username is already taken.'
        : 'A record with these details already exists.';
  } else if (error.code === 'P2025') {
    status = 404;
    message = 'The requested record was not found.';
  } else if (error.code === 'P2003') {
    status = 409;
    message = 'This record is still referenced by other data and cannot be changed or removed.';
  } else if (error.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body contains invalid JSON.';
  }

  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}:`, error);
    if (env.isProduction) message = 'Something went wrong on the server. Please try again later.';
    errors = undefined;
  }

  res.status(status).json({
    success: false,
    message,
    ...(errors?.length ? { errors } : {}),
  });
}
