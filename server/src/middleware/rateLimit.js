import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

function jsonRateLimiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit: env.isTest ? 100000 : limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ success: false, message });
    },
  });
}

export const authLimiter = jsonRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
});

export const trackingLimiter = jsonRateLimiter({
  windowMs: 60 * 1000,
  limit: 240,
  message: 'Too many tracking requests. Please slow down.',
});

export const apiLimiter = jsonRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 1500,
  message: 'Too many requests. Please try again later.',
});
