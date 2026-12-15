import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateUniqueSlug } from '../utils/slug.js';

function serializeCategory(category) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    icon: category.icon,
    createdAt: category.createdAt,
    productCount: category._count?.products ?? 0,
  };
}

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { id: 'asc' },
    include: { _count: { select: { products: true } } },
  });

  res.json({ success: true, data: categories.map(serializeCategory) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, icon } = req.validated;

  const duplicate = await prisma.category.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
    select: { id: true },
  });
  if (duplicate) {
    throw ApiError.conflict('A category with this name already exists.', {
      errors: [{ field: 'name', message: 'This category already exists.' }],
    });
  }

  const slug = await generateUniqueSlug(prisma.category, name);

  const category = await prisma.category.create({
    data: { name, slug, icon },
    include: { _count: { select: { products: true } } },
  });

  res.status(201).json({ success: true, data: serializeCategory(category) });
});
