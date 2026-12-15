import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cleanupUnusedUploads } from '../utils/files.js';
import { deriveShortDescription, generateUniqueSlug } from '../utils/slug.js';

const productInclude = {
  category: { select: { id: true, name: true, slug: true, icon: true } },
  images: { orderBy: { sortOrder: 'asc' }, select: { id: true, url: true, sortOrder: true } },
  _count: { select: { views: true, clicks: true } },
};

export function serializeProduct(product) {
  const { _count, images, ...rest } = product;
  return {
    ...rest,
    price: Number(product.price),
    rating: Number(product.rating),
    specs: Array.isArray(product.specs) ? product.specs : [],
    galleryImages: (images || []).map((image) => image.url),
    viewCount: _count?.views ?? 0,
    clickCount: _count?.clicks ?? 0,
  };
}

function buildProductWhere(query) {
  const where = {};

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { shortDescription: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
      { category: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  if (query.category) where.category = { slug: query.category };
  if (query.featured !== undefined) where.featured = query.featured;

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  if (query.store === 'makro') where.makroUrl = { not: null };
  else if (query.store === 'leroy') where.leroyMerlinUrl = { not: null };
  else if (query.store === 'both') where.AND = [{ makroUrl: { not: null } }, { leroyMerlinUrl: { not: null } }];

  return where;
}

const ORDER_BY = {
  newest: [{ createdAt: 'desc' }, { id: 'desc' }],
  oldest: [{ createdAt: 'asc' }, { id: 'asc' }],
  price_asc: [{ price: 'asc' }, { id: 'asc' }],
  price_desc: [{ price: 'desc' }, { id: 'asc' }],
  rating: [{ rating: 'desc' }, { createdAt: 'desc' }],
  name: [{ name: 'asc' }],
  popular: [{ views: { _count: 'desc' } }, { clicks: { _count: 'desc' } }, { createdAt: 'desc' }],
};

export const listProducts = asyncHandler(async (req, res) => {
  const query = req.validatedQuery;
  const where = buildProductWhere(query);
  const skip = (query.page - 1) * query.limit;

  const [total, products] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: ORDER_BY[query.sort] || ORDER_BY.newest,
      skip,
      take: query.limit,
      include: productInclude,
    }),
  ]);

  const totalPages = Math.ceil(total / query.limit);

  res.json({
    success: true,
    data: products.map(serializeProduct),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1,
    },
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const key = String(req.params.idOrSlug || '').trim();
  if (!key) throw ApiError.notFound('Product not found.');

  const isNumericId = /^\d+$/.test(key);
  const product = await prisma.product.findFirst({
    where: isNumericId ? { id: Number(key) } : { slug: key },
    include: productInclude,
  });

  if (!product) throw ApiError.notFound('Product not found. It may have been removed.');

  res.json({ success: true, data: serializeProduct(product) });
});

async function assertCategoryExists(categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) {
    throw ApiError.unprocessable('The selected category does not exist.', {
      errors: [{ field: 'categoryId', message: 'Choose an existing category.' }],
    });
  }
}

function buildProductData(data) {
  const galleryImages = [...new Set(data.galleryImages || [])];
  return {
    name: data.name,
    shortDescription: data.shortDescription?.trim() || deriveShortDescription(data.description),
    description: data.description,
    price: data.price,
    categoryId: data.categoryId,
    image: data.image,
    makroUrl: data.makroUrl || null,
    leroyMerlinUrl: data.leroyMerlinUrl || null,
    featured: data.featured,
    rating: data.rating,
    specs: data.specs || [],
    galleryImages,
  };
}

export const createProduct = asyncHandler(async (req, res) => {
  const { galleryImages, ...data } = buildProductData(req.validated);
  await assertCategoryExists(data.categoryId);

  const slug = await generateUniqueSlug(prisma.product, data.name);

  const product = await prisma.product.create({
    data: {
      ...data,
      slug,
      images: {
        create: galleryImages.map((url, index) => ({ url, sortOrder: index })),
      },
    },
    include: productInclude,
  });

  res.status(201).json({ success: true, data: serializeProduct(product) });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw ApiError.notFound('Product not found.');

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: { select: { url: true } } },
  });
  if (!existing) throw ApiError.notFound('Product not found.');

  const { galleryImages, ...data } = buildProductData(req.validated);
  if (data.categoryId !== existing.categoryId) await assertCategoryExists(data.categoryId);

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...data,
      images: {
        deleteMany: {},
        create: galleryImages.map((url, index) => ({ url, sortOrder: index })),
      },
    },
    include: productInclude,
  });

  const previousUrls = [existing.image, ...existing.images.map((image) => image.url)];
  const nextUrls = new Set([data.image, ...galleryImages]);
  const removedUrls = previousUrls.filter((url) => !nextUrls.has(url));
  if (removedUrls.length > 0) {
    await cleanupUnusedUploads(removedUrls).catch(() => {});
  }

  res.json({ success: true, data: serializeProduct(product) });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw ApiError.notFound('Product not found.');

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: { select: { url: true } } },
  });
  if (!existing) throw ApiError.notFound('Product not found.');

  await prisma.product.delete({ where: { id } });

  const removedUrls = [existing.image, ...existing.images.map((image) => image.url)];
  await cleanupUnusedUploads(removedUrls).catch(() => {});

  res.json({ success: true, message: 'Product deleted successfully.' });
});
