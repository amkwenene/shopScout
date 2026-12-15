import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { clearAuthCookie, setAuthCookie } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const BCRYPT_ROUNDS = 12;

function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function issueSession(res, user) {
  const token = jwt.sign({ sub: String(user.id), role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
  setAuthCookie(res, token);
}

export const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.validated;

  const existingEmail = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existingEmail) {
    throw ApiError.conflict('An account with this email address already exists.', {
      errors: [{ field: 'email', message: 'This email address is already registered.' }],
    });
  }

  const existingUsername = await prisma.user.findUnique({ where: { username }, select: { id: true } });
  if (existingUsername) {
    throw ApiError.conflict('This username is already taken.', {
      errors: [{ field: 'username', message: 'Choose a different username.' }],
    });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  // Registration always creates a standard USER. Admin accounts can only be
  // created or promoted by the seed script / server operators.
  const user = await prisma.user.create({
    data: { username, email, password: passwordHash, role: 'USER' },
    select: { id: true, username: true, email: true, role: true, createdAt: true },
  });

  issueSession(res, user);
  res.status(201).json({ success: true, data: { user: serializeUser(user) } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated;

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

  if (!user || !passwordMatches) {
    // Deliberately identical response for unknown emails and wrong passwords.
    throw ApiError.unauthorized('Invalid email or password.');
  }

  issueSession(res, user);
  res.json({ success: true, data: { user: serializeUser(user) } });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'You have been signed out.' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: serializeUser(req.user) } });
});
