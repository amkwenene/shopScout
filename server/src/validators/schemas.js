import { z } from 'zod';
import { env } from '../config/env.js';
import { isAllowedImageReference, isStoreUrl } from '../utils/urls.js';

export const CATEGORY_ICONS = [
  'grid',
  'tv',
  'laptop',
  'wrench',
  'hammer',
  'sofa',
  'armchair',
  'chef-hat',
  'microwave',
  'cup-soda',
  'sprout',
  'trees',
  'shirt',
  'package',
];

const emptyToUndefined = (schema) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), schema);

const imageReference = z
  .string()
  .trim()
  .max(500, 'Image URL is too long')
  .refine(isAllowedImageReference, 'Enter a valid image URL (uploaded file, /images/... path or https URL)');

const optionalStoreUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z.string().trim().url('Enter a valid URL, including https://').max(1000).nullable().optional(),
);

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be at most 30 characters')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Username may only contain letters, numbers, dots, underscores and hyphens'),
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(255),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters')
      .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), 'Password must contain at least one letter and one number'),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
    password: z.string().min(1, 'Password is required').max(72),
  })
  .strict();

const specsSchema = z
  .array(
    z
      .object({
        label: z.string().trim().min(1, 'Specification label is required').max(80),
        value: z.string().trim().min(1, 'Specification value is required').max(250),
      })
      .strict(),
  )
  .max(20, 'A product can have at most 20 specifications')
  .default([]);

export const productSchema = z
  .object({
    name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(160),
    shortDescription: z
      .string()
      .trim()
      .max(220, 'Short description must be at most 220 characters')
      .nullable()
      .optional()
      .transform((value) => value || ''),
    description: z
      .string()
      .trim()
      .min(20, 'Description must be at least 20 characters')
      .max(10000, 'Description is too long'),
    price: z
      .coerce.number({ invalid_type_error: 'Price must be a number' })
      .positive('Price must be greater than zero')
      .max(99999999.99, 'Price is too large')
      .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-6, 'Price may have at most two decimal places'),
    categoryId: z.coerce.number().int('Choose a category').positive('Choose a category'),
    image: imageReference,
    galleryImages: z
      .array(imageReference)
      .max(env.MAX_GALLERY_IMAGES, `You can add up to ${env.MAX_GALLERY_IMAGES} gallery images`)
      .default([]),
    makroUrl: optionalStoreUrl,
    leroyMerlinUrl: optionalStoreUrl,
    featured: z.boolean().default(false),
    rating: z
      .coerce.number({ invalid_type_error: 'Rating must be a number' })
      .min(0, 'Rating cannot be negative')
      .max(5, 'Rating cannot be greater than 5')
      .refine((value) => Math.abs(Math.round(value * 10) - value * 10) < 1e-6, 'Rating may have at most one decimal place')
      .default(0),
    specs: specsSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.makroUrl && !isStoreUrl(data.makroUrl, 'makro')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['makroUrl'],
        message: 'Makro links must point to makro.co.za',
      });
    }
    if (data.leroyMerlinUrl && !isStoreUrl(data.leroyMerlinUrl, 'leroy')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['leroyMerlinUrl'],
        message: 'Leroy Merlin links must point to leroymerlin.co.za',
      });
    }
    if (!data.makroUrl && !data.leroyMerlinUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['makroUrl'],
        message: 'Add at least one store link (Makro or Leroy Merlin)',
      });
    }
  });

export const categorySchema = z
  .object({
    name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(80),
    icon: z.enum(CATEGORY_ICONS).default('grid'),
  })
  .strict();

export const listProductsQuerySchema = z
  .object({
    page: emptyToUndefined(z.coerce.number().int().min(1).default(1)),
    limit: emptyToUndefined(z.coerce.number().int().min(1).max(100).default(12)),
    search: emptyToUndefined(z.string().trim().max(120).optional()),
    category: emptyToUndefined(z.string().trim().max(100).optional()),
    minPrice: emptyToUndefined(z.coerce.number().min(0).max(99999999.99).optional()),
    maxPrice: emptyToUndefined(z.coerce.number().min(0).max(99999999.99).optional()),
    store: emptyToUndefined(z.enum(['makro', 'leroy', 'both']).optional()),
    featured: emptyToUndefined(z.enum(['true', 'false']).transform((value) => value === 'true').optional()),
    sort: emptyToUndefined(
      z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'popular', 'rating', 'name']).default('newest'),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.minPrice !== undefined && data.maxPrice !== undefined && data.minPrice > data.maxPrice) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['minPrice'], message: 'Minimum price cannot be greater than maximum price' });
    }
  });

export const analyticsQuerySchema = z
  .object({
    days: emptyToUndefined(z.coerce.number().int().min(1).max(365).default(30)),
    from: emptyToUndefined(z.string().datetime({ offset: true }).optional()),
    to: emptyToUndefined(z.string().datetime({ offset: true }).optional()),
  })
  .superRefine((data, ctx) => {
    if (data.from && data.to && new Date(data.from) > new Date(data.to)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['from'], message: 'Start date must be before end date' });
    }
  });

export const clickSchema = z
  .object({
    store: z.enum(['MAKRO', 'LEROY_MERLIN'], { errorMap: () => ({ message: 'Store must be MAKRO or LEROY_MERLIN' }) }),
  })
  .strict();
