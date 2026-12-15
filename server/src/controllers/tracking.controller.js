import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function parseProductId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) throw ApiError.notFound('Product not found.');
  return id;
}

export const recordProductView = asyncHandler(async (req, res) => {
  const productId = parseProductId(req.params.id);
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) throw ApiError.notFound('Product not found.');

  await prisma.productView.create({ data: { productId } });
  res.status(204).end();
});

export const recordProductClick = asyncHandler(async (req, res) => {
  const productId = parseProductId(req.params.id);
  const { store } = req.validated;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, makroUrl: true, leroyMerlinUrl: true },
  });
  if (!product) throw ApiError.notFound('Product not found.');

  const url = store === 'MAKRO' ? product.makroUrl : product.leroyMerlinUrl;
  if (!url) {
    throw ApiError.badRequest('This product is not available on the selected store.');
  }

  await prisma.productClick.create({ data: { productId, storeName: store } });
  res.status(204).end();
});
