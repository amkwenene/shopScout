import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export const AUTH_COOKIE = 'shopscout_token';
export const SESSION_HINT_COOKIE = 'shopscout_logged_in';

export const authCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.cookieSecure,
  path: '/',
};

// A readable, non-sensitive hint that lets the SPA skip calling /auth/me for
// anonymous visitors (avoids a noisy 401 on every public page load). The real
// session token remains in the HTTP-only cookie above and is always verified
// by the API before any protected action is allowed.
const sessionHintCookieOptions = {
  httpOnly: false,
  sameSite: 'lax',
  secure: env.cookieSecure,
  path: '/',
};

export function setAuthCookie(res, token) {
  const maxAge = 7 * 24 * 60 * 60 * 1000;
  res.cookie(AUTH_COOKIE, token, { ...authCookieOptions, maxAge });
  res.cookie(SESSION_HINT_COOKIE, '1', { ...sessionHintCookieOptions, maxAge });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, authCookieOptions);
  res.clearCookie(SESSION_HINT_COOKIE, sessionHintCookieOptions);
}

function extractToken(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE];
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) throw ApiError.unauthorized('Please sign in to continue.');

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch {
      throw ApiError.unauthorized('Your session has expired. Please sign in again.');
    }

    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw ApiError.unauthorized('Invalid session. Please sign in again.');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, email: true, role: true, createdAt: true },
    });

    if (!user) throw ApiError.unauthorized('This account no longer exists.');

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized('Please sign in to continue.'));
  if (req.user.role !== 'ADMIN') {
    return next(ApiError.forbidden('Administrator access is required for this action.'));
  }
  return next();
}
