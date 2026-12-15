import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env'), quiet: true });

const optionalBoolean = z
  .enum(['true', 'false'])
  .optional()
  .transform((value) => (value === undefined ? undefined : value === 'true'));

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DIRECT_URL: z.string().optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  COOKIE_SECURE: optionalBoolean,
  TRUST_PROXY: optionalBoolean,
  CLIENT_ORIGIN: z.string().optional().default(''),
  PUBLIC_SITE_URL: z.string().url().optional().default('http://localhost:5000'),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_FILE_SIZE_MB: z.coerce.number().int().min(1).max(25).default(5),
  MAX_GALLERY_IMAGES: z.coerce.number().int().min(1).max(12).default(6),
  CLIENT_DIST_PATH: z.string().optional(),
  ADMIN_USERNAME: z.string().optional().default('admin'),
  ADMIN_EMAIL: z.string().optional().default('admin@shopscout.local'),
  ADMIN_PASSWORD: z.string().optional().default('Admin@12345'),
  SEED_SAMPLE_DATA: z.string().optional().default('true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `- ${issue.path.join('.')}: ${issue.message}`).join('\n');
  throw new Error(`Invalid server environment configuration:\n${details}`);
}

const data = parsed.data;
const isProduction = data.NODE_ENV === 'production';
const directUrl = data.DIRECT_URL?.trim() || data.DATABASE_URL;

// Prisma reads DIRECT_URL from the environment when a schema declares
// `directUrl`; fall back to DATABASE_URL when no separate direct connection
// is configured (e.g. local PostgreSQL or a Neon direct-only setup).
process.env.DIRECT_URL = directUrl;

export const env = {
  ...data,
  DIRECT_URL: directUrl,
  directUrl,
  isProduction,
  isTest: data.NODE_ENV === 'test',
  cookieSecure: data.COOKIE_SECURE === undefined ? isProduction : data.COOKIE_SECURE,
  trustProxy: data.TRUST_PROXY ?? isProduction,
  corsOrigins: data.CLIENT_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  uploadDir: path.resolve(SERVER_ROOT, data.UPLOAD_DIR),
  clientDistPath: path.resolve(SERVER_ROOT, data.CLIENT_DIST_PATH || path.join('..', 'client', 'dist')),
  publicSiteUrl: data.PUBLIC_SITE_URL.replace(/\/+$/, ''),
  maxFileSizeBytes: data.MAX_FILE_SIZE_MB * 1024 * 1024,
};
