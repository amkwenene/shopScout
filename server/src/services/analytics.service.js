import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeProduct } from '../controllers/product.controller.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 366;
const STORES = ['MAKRO', 'LEROY_MERLIN'];

const productSummarySelect = {
  id: true,
  name: true,
  slug: true,
  image: true,
  category: { select: { id: true, name: true, slug: true } },
};

function resolveRange(query) {
  const to = query.to ? new Date(query.to) : new Date();
  const from = query.from ? new Date(query.from) : new Date(to.getTime() - query.days * DAY_MS);

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    throw ApiError.unprocessable('Invalid date range.');
  }
  if (from > to) throw ApiError.unprocessable('Start date must be before end date.');
  if (to.getTime() - from.getTime() > MAX_RANGE_DAYS * DAY_MS) {
    throw ApiError.unprocessable('Analytics date ranges cannot exceed 366 days.');
  }

  const effectiveDays = query.days ?? Math.max(1, Math.ceil((to.getTime() - from.getTime()) / DAY_MS));
  return { from, to, days: effectiveDays };
}

function buildDailySeries(timestamps, from, to) {
  const counts = new Map();
  for (const timestamp of timestamps) {
    const key = new Date(timestamp).toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const series = [];
  const cursor = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  const end = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  while (cursor.getTime() <= end) {
    const key = cursor.toISOString().slice(0, 10);
    series.push({ date: key, count: counts.get(key) || 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return series;
}

function buildCategoryTotals(productTotals, productMap) {
  const totals = new Map();
  for (const [productId, count] of productTotals.entries()) {
    const product = productMap.get(productId);
    if (!product) continue;
    const category = product.category;
    const current = totals.get(category.id) || { category, count: 0 };
    current.count += count;
    totals.set(category.id, current);
  }
  return [...totals.values()].sort((a, b) => b.count - a.count || a.category.name.localeCompare(b.category.name)).slice(0, 10);
}

function emptyStoreCounts() {
  return Object.fromEntries(STORES.map((store) => [store, 0]));
}

export async function getClicksReport(query) {
  const range = resolveRange(query);
  const where = { clickedAt: { gte: range.from, lte: range.to } };

  const [total, storeGroups, productStoreGroups, recentRows, timestampRows] = await Promise.all([
    prisma.productClick.count({ where }),
    prisma.productClick.groupBy({ by: ['storeName'], where, _count: { _all: true } }),
    prisma.productClick.groupBy({ by: ['productId', 'storeName'], where, _count: { _all: true } }),
    prisma.productClick.findMany({
      where,
      orderBy: { clickedAt: 'desc' },
      take: 10,
      select: { id: true, storeName: true, clickedAt: true, product: { select: productSummarySelect } },
    }),
    prisma.productClick.findMany({ where, select: { clickedAt: true } }),
  ]);

  const storeCounts = emptyStoreCounts();
  for (const group of storeGroups) storeCounts[group.storeName] = group._count._all;

  const perProduct = new Map();
  for (const group of productStoreGroups) {
    const current = perProduct.get(group.productId) || { total: 0, ...emptyStoreCounts() };
    current.total += group._count._all;
    current[group.storeName] = group._count._all;
    perProduct.set(group.productId, current);
  }

  const productIds = [...perProduct.keys()];
  const products = productIds.length
    ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: productSummarySelect })
    : [];
  const productMap = new Map(products.map((product) => [product.id, product]));

  const topProducts = productIds
    .map((productId) => ({
      product: productMap.get(productId),
      clicks: perProduct.get(productId).total,
      makroClicks: perProduct.get(productId).MAKRO,
      leroyMerlinClicks: perProduct.get(productId).LEROY_MERLIN,
    }))
    .filter((row) => row.product)
    .sort((a, b) => b.clicks - a.clicks || a.product.name.localeCompare(b.product.name))
    .slice(0, 10);

  const categoryTotals = buildCategoryTotals(
    new Map([...perProduct.entries()].map(([productId, counts]) => [productId, counts.total])),
    productMap,
  );

  return {
    range: { from: range.from.toISOString(), to: range.to.toISOString(), days: range.days },
    total,
    byStore: STORES.map((storeName) => ({ storeName, count: storeCounts[storeName] })),
    topProducts,
    topCategories: categoryTotals.map((row) => ({ category: row.category, clicks: row.count })),
    daily: buildDailySeries(timestampRows.map((row) => row.clickedAt), range.from, range.to),
    recent: recentRows,
  };
}

export async function getViewsReport(query) {
  const range = resolveRange(query);
  const where = { viewedAt: { gte: range.from, lte: range.to } };

  const [total, productGroups, recentRows, timestampRows] = await Promise.all([
    prisma.productView.count({ where }),
    prisma.productView.groupBy({ by: ['productId'], where, _count: { _all: true } }),
    prisma.productView.findMany({
      where,
      orderBy: { viewedAt: 'desc' },
      take: 10,
      select: { id: true, viewedAt: true, product: { select: productSummarySelect } },
    }),
    prisma.productView.findMany({ where, select: { viewedAt: true } }),
  ]);

  const perProduct = new Map(productGroups.map((group) => [group.productId, group._count._all]));
  const productIds = [...perProduct.keys()];
  const products = productIds.length
    ? await prisma.product.findMany({ where: { id: { in: productIds } }, select: productSummarySelect })
    : [];
  const productMap = new Map(products.map((product) => [product.id, product]));

  const topProducts = productIds
    .map((productId) => ({ product: productMap.get(productId), views: perProduct.get(productId) }))
    .filter((row) => row.product)
    .sort((a, b) => b.views - a.views || a.product.name.localeCompare(b.product.name))
    .slice(0, 10);

  const categoryTotals = buildCategoryTotals(perProduct, productMap);

  return {
    range: { from: range.from.toISOString(), to: range.to.toISOString(), days: range.days },
    total,
    topProducts,
    topCategories: categoryTotals.map((row) => ({ category: row.category, views: row.count })),
    daily: buildDailySeries(timestampRows.map((row) => row.viewedAt), range.from, range.to),
    recent: recentRows,
  };
}

export async function getSummary() {
  const [totalProducts, totalCategories, totalClicks, totalViews, latestProducts, storeGroups, viewGroups, products] =
    await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.productClick.count(),
      prisma.productView.count(),
      prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          category: { select: { id: true, name: true, slug: true, icon: true } },
          images: { orderBy: { sortOrder: 'asc' }, select: { id: true, url: true, sortOrder: true } },
          _count: { select: { views: true, clicks: true } },
        },
      }),
      prisma.productClick.groupBy({ by: ['storeName'], _count: { _all: true } }),
      prisma.productView.groupBy({ by: ['productId'], _count: { _all: true } }),
      prisma.product.findMany({ select: productSummarySelect }),
    ]);

  const storeCounts = emptyStoreCounts();
  for (const group of storeGroups) storeCounts[group.storeName] = group._count._all;

  const viewProductIds = new Set(viewGroups.map((group) => group.productId));
  const productsWithViews = products.filter((product) => viewProductIds.has(product.id));
  const viewCountMap = new Map(viewGroups.map((group) => [group.productId, group._count._all]));
  const topViewedProducts = productsWithViews
    .map((product) => ({ product, views: viewCountMap.get(product.id) || 0 }))
    .sort((a, b) => b.views - a.views || a.product.name.localeCompare(b.product.name))
    .slice(0, 5);

  return {
    totalProducts,
    totalCategories,
    totalClicks,
    totalViews,
    clicksByStore: STORES.map((storeName) => ({ storeName, count: storeCounts[storeName] })),
    topViewedProducts,
    latestProducts: latestProducts.map(serializeProduct),
  };
}
