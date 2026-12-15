import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/shopscout_test?schema=public';
const TEST_DIRECT_URL = process.env.TEST_DIRECT_URL || TEST_DATABASE_URL;
const ADMIN = { email: 'admin@shopscout.local', password: 'Admin@12345' };
const JWT_SECRET = 'test-only-jwt-secret-that-is-at-least-32-characters-long';
const PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nWQAAAAASUVORK5CYII=',
  'base64',
);

let app;
let prisma;
let adminAgent;
let userAgent;

const seedEnv = {
  ...process.env,
  NODE_ENV: 'test',
  DATABASE_URL: TEST_DATABASE_URL,
  DIRECT_URL: TEST_DIRECT_URL,
  JWT_SECRET,
  ADMIN_USERNAME: 'admin',
  ADMIN_EMAIL: ADMIN.email,
  ADMIN_PASSWORD: ADMIN.password,
  SEED_SAMPLE_DATA: 'true',
  UPLOAD_DIR: 'uploads',
};

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = TEST_DATABASE_URL;
  process.env.DIRECT_URL = TEST_DIRECT_URL;
  process.env.JWT_SECRET = JWT_SECRET;
  process.env.COOKIE_SECURE = 'false';
  process.env.TRUST_PROXY = 'false';
  process.env.CLIENT_ORIGIN = '';
  process.env.ADMIN_USERNAME = 'admin';
  process.env.ADMIN_EMAIL = ADMIN.email;
  process.env.ADMIN_PASSWORD = ADMIN.password;
  process.env.SEED_SAMPLE_DATA = 'true';

  // Prepare a clean, fully migrated test database.
  execSync('npx prisma migrate deploy', { cwd: serverRoot, env: seedEnv, stdio: 'pipe' });
  const { PrismaClient } = await import('@prisma/client');
  const setupClient = new PrismaClient({ datasources: { db: { url: TEST_DATABASE_URL } } });
  await setupClient.$executeRawUnsafe(
    'TRUNCATE TABLE product_clicks, product_views, product_images, products, categories, users RESTART IDENTITY CASCADE',
  );
  await setupClient.$disconnect();
  execSync('node prisma/seed.js', { cwd: serverRoot, env: seedEnv, stdio: 'pipe' });

  const appModule = await import('../src/app.js');
  app = appModule.createApp();
  const prismaModule = await import('../src/config/prisma.js');
  prisma = prismaModule.prisma;

  adminAgent = request.agent(app);
  userAgent = request.agent(app);
});

after(async () => {
  if (prisma) await prisma.$disconnect();
});

test('health check responds and unknown API routes return JSON 404', async () => {
  const health = await request(app).get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.data.status, 'ok');

  const missing = await request(app).get('/api/does-not-exist');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.success, false);
});

test('catalogue lists seeded products with pagination, search, filters and sorting', async () => {
  const list = await request(app).get('/api/products');
  assert.equal(list.status, 200);
  assert.equal(list.body.meta.total, 15);
  assert.equal(list.body.data.length, 12);
  assert.equal(list.body.meta.totalPages, 2);
  assert.equal(list.body.meta.hasNextPage, true);
  assert.deepEqual(
    list.body.data.map((product) => product.name).slice(0, 3),
    ['Samsung 55" Smart TV', 'Samsung Sound Bar', 'Lenovo Laptop'],
  );

  const page2 = await request(app).get('/api/products?page=2&limit=12');
  assert.equal(page2.status, 200);
  assert.equal(page2.body.data.length, 3);
  assert.equal(page2.body.meta.hasPreviousPage, true);

  const search = await request(app).get('/api/products?search=drill');
  assert.equal(search.status, 200);
  assert.equal(search.body.meta.total, 1);
  assert.equal(search.body.data[0].name, 'Bosch Drill');

  const tools = await request(app).get('/api/products?category=tools');
  assert.equal(tools.body.meta.total, 3);

  const featured = await request(app).get('/api/products?featured=true&limit=100');
  assert.equal(featured.body.meta.total, 8);
  assert.ok(featured.body.data.every((product) => product.featured));

  const both = await request(app).get('/api/products?store=both&limit=100');
  assert.equal(both.body.meta.total, 6);
  assert.ok(both.body.data.every((product) => product.makroUrl && product.leroyMerlinUrl));

  const leroy = await request(app).get('/api/products?store=leroy&limit=100');
  assert.equal(leroy.body.meta.total, 6);

  const price = await request(app).get('/api/products?minPrice=1000&maxPrice=3000&sort=price_asc&limit=100');
  assert.ok(price.body.data.length > 0);
  assert.ok(price.body.data.every((product) => product.price >= 1000 && product.price <= 3000));
  const prices = price.body.data.map((product) => product.price);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));

  const invalidRange = await request(app).get('/api/products?minPrice=5000&maxPrice=100');
  assert.equal(invalidRange.status, 422);
  assert.equal(invalidRange.body.success, false);

  const popular = await request(app).get('/api/products?sort=popular&limit=3');
  assert.equal(popular.status, 200);
  assert.ok(popular.body.data[0].viewCount >= popular.body.data[1].viewCount);
});

test('product detail works by slug and id, and unknown products return 404', async () => {
  const bySlug = await request(app).get('/api/products/bosch-drill');
  assert.equal(bySlug.status, 200);
  assert.equal(bySlug.body.data.name, 'Bosch Drill');
  assert.equal(bySlug.body.data.galleryImages.length, 2);
  assert.equal(bySlug.body.data.specs.length, 6);

  const byId = await request(app).get(`/api/products/${bySlug.body.data.id}`);
  assert.equal(byId.status, 200);
  assert.equal(byId.body.data.slug, 'bosch-drill');

  const missing = await request(app).get('/api/products/not-a-real-product');
  assert.equal(missing.status, 404);
});

test('authentication: register, validation, duplicate handling, login and logout', async () => {
  const weak = await request(app).post('/api/auth/register').send({ username: 'ab', email: 'bad', password: 'short' });
  assert.equal(weak.status, 422);
  assert.ok(Array.isArray(weak.body.errors));

  const roleInjection = await request(app)
    .post('/api/auth/register')
    .send({ username: 'sneaky', email: 'sneaky@example.com', password: 'Password123', role: 'ADMIN' });
  assert.equal(roleInjection.status, 422);

  const registered = await userAgent
    .post('/api/auth/register')
    .send({ username: 'shopper', email: 'shopper@example.com', password: 'Password123' });
  assert.equal(registered.status, 201);
  assert.equal(registered.body.data.user.role, 'USER');
  assert.equal(registered.body.data.user.password, undefined);
  assert.match(registered.headers['set-cookie']?.[0] || '', /shopscout_token=/);
  assert.match(registered.headers['set-cookie']?.[0] || '', /HttpOnly/i);

  const duplicate = await request(app)
    .post('/api/auth/register')
    .send({ username: 'shopper2', email: 'shopper@example.com', password: 'Password123' });
  assert.equal(duplicate.status, 409);

  const me = await userAgent.get('/api/auth/me');
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.email, 'shopper@example.com');

  const badLogin = await request(app).post('/api/auth/login').send({ email: ADMIN.email, password: 'wrong-password' });
  assert.equal(badLogin.status, 401);
  assert.equal(badLogin.body.message, 'Invalid email or password.');

  const adminLogin = await adminAgent.post('/api/auth/login').send(ADMIN);
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.body.data.user.role, 'ADMIN');

  const logout = await userAgent.post('/api/auth/logout');
  assert.equal(logout.status, 200);
  const meAfterLogout = await userAgent.get('/api/auth/me');
  assert.equal(meAfterLogout.status, 401);

  // Sign the standard user back in for the authorization tests below.
  const userLogin = await userAgent.post('/api/auth/login').send({ email: 'shopper@example.com', password: 'Password123' });
  assert.equal(userLogin.status, 200);
  assert.equal(userLogin.body.data.user.role, 'USER');
});

test('authorization: public users cannot access admin endpoints', async () => {
  assert.equal((await request(app).post('/api/products').send({})).status, 401);
  assert.equal((await userAgent.post('/api/products').send({})).status, 403);
  assert.equal((await userAgent.post('/api/categories').send({ name: 'Nope' })).status, 403);
  assert.equal((await userAgent.get('/api/analytics/summary')).status, 403);
  assert.equal((await userAgent.get('/api/analytics/clicks')).status, 403);
  assert.equal((await userAgent.get('/api/analytics/views')).status, 403);
  assert.equal((await userAgent.post('/api/uploads/images')).status, 403);
  assert.equal((await adminAgent.get('/api/auth/me')).body.data.user.role, 'ADMIN');
});

test('admin can create a product and validation rejects bad links and data', async () => {
  const base = {
    name: 'Test Fridge',
    shortDescription: 'A test refrigerator for integration testing.',
    description: 'This is a full product description that is comfortably longer than twenty characters.',
    price: 7499.5,
    categoryId: 4,
    image: '/images/seed/kettle-1.svg',
    galleryImages: ['/images/seed/kettle-2.svg'],
    makroUrl: 'https://www.makro.co.za/test-fridge',
    leroyMerlinUrl: null,
    featured: false,
    rating: 4.3,
    specs: [{ label: 'Capacity', value: '300 litres' }],
  };

  const invalidStore = await adminAgent.post('/api/products').send({ ...base, makroUrl: 'https://evil.example.com/product' });
  assert.equal(invalidStore.status, 422);
  assert.ok(invalidStore.body.errors.some((error) => error.field === 'makroUrl'));

  const insecureStore = await adminAgent.post('/api/products').send({ ...base, makroUrl: 'http://www.makro.co.za/test-fridge' });
  assert.equal(insecureStore.status, 422);

  const noStore = await adminAgent.post('/api/products').send({ ...base, makroUrl: '', leroyMerlinUrl: null });
  assert.equal(noStore.status, 422);

  const invalidCategory = await adminAgent.post('/api/products').send({ ...base, categoryId: 99999 });
  assert.equal(invalidCategory.status, 422);

  const invalidPrice = await adminAgent.post('/api/products').send({ ...base, price: -10 });
  assert.equal(invalidPrice.status, 422);

  const created = await adminAgent.post('/api/products').send(base);
  assert.equal(created.status, 201);
  assert.equal(created.body.data.slug, 'test-fridge');
  assert.equal(created.body.data.price, 7499.5);
  assert.equal(created.body.data.rating, 4.3);
  assert.equal(created.body.data.leroyMerlinUrl, null);
  assert.equal(created.body.data.galleryImages.length, 1);

  // A product with a missing store link must expose that in the data so the UI can disable the button.
  assert.equal(created.body.data.makroUrl, base.makroUrl);
});

test('admin can update a product, manage links independently, and delete it', async () => {
  const created = await adminAgent.post('/api/products').send({
    name: 'Test Patio Chair',
    shortDescription: 'Comfortable patio seating for testing.',
    description: 'A full product description that is definitely longer than twenty characters for validation.',
    price: 899,
    categoryId: 5,
    image: '/images/seed/outdoor-chair-1.svg',
    galleryImages: [],
    makroUrl: 'https://www.makro.co.za/test-patio-chair',
    leroyMerlinUrl: 'https://leroymerlin.co.za/test-patio-chair',
    featured: false,
    rating: 3.5,
    specs: [],
  });
  assert.equal(created.status, 201);
  const id = created.body.data.id;

  const invalidUpdate = await adminAgent.put(`/api/products/${id}`).send({
    name: 'Test Patio Chair',
    shortDescription: 'Comfortable patio seating for testing.',
    description: 'A full product description that is definitely longer than twenty characters for validation.',
    price: 899,
    categoryId: 5,
    image: '/images/seed/outdoor-chair-1.svg',
    galleryImages: [],
    makroUrl: null,
    leroyMerlinUrl: null,
    featured: false,
    rating: 3.5,
    specs: [],
  });
  assert.equal(invalidUpdate.status, 422);

  const updated = await adminAgent.put(`/api/products/${id}`).send({
    name: 'Test Patio Chair Updated',
    shortDescription: 'Updated short description.',
    description: 'An updated full product description that is definitely longer than twenty characters.',
    price: 999.99,
    categoryId: 5,
    image: '/images/seed/outdoor-chair-2.svg',
    galleryImages: ['/images/seed/outdoor-chair-3.svg'],
    makroUrl: null,
    leroyMerlinUrl: 'https://leroymerlin.co.za/test-patio-chair',
    featured: true,
    rating: 4.5,
    specs: [{ label: 'Material', value: 'Aluminium' }],
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.name, 'Test Patio Chair Updated');
  assert.equal(updated.body.data.slug, 'test-patio-chair');
  assert.equal(updated.body.data.makroUrl, null);
  assert.equal(updated.body.data.price, 999.99);
  assert.equal(updated.body.data.featured, true);

  const removed = await adminAgent.delete(`/api/products/${id}`);
  assert.equal(removed.status, 200);
  assert.equal((await request(app).get(`/api/products/${id}`)).status, 404);
  assert.equal((await adminAgent.delete(`/api/products/${id}`)).status, 404);
});

test('admin can create categories and duplicates are rejected', async () => {
  const created = await adminAgent.post('/api/categories').send({ name: 'Outdoor Living', icon: 'trees' });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.slug, 'outdoor-living');
  assert.equal(created.body.data.icon, 'trees');
  assert.equal(created.body.data.productCount, 0);

  const duplicate = await adminAgent.post('/api/categories').send({ name: 'outdoor living', icon: 'grid' });
  assert.equal(duplicate.status, 409);

  const invalidIcon = await adminAgent.post('/api/categories').send({ name: 'Bad Icon', icon: 'rocket' });
  assert.equal(invalidIcon.status, 422);

  const list = await request(app).get('/api/categories');
  assert.equal(list.status, 200);
  assert.equal(list.body.data.length, 7);
  const fashion = list.body.data.find((category) => category.slug === 'fashion-accessories');
  assert.ok(fashion);
  assert.equal(fashion.name, 'Fashion & Accessories');
  assert.equal(fashion.icon, 'shirt');
});

test('image uploads validate content, persist files and are removed with their product', async () => {
  const uploaded = await adminAgent.post('/api/uploads/images').attach('images', PNG_BUFFER, { filename: 'sample.png', contentType: 'image/png' });
  assert.equal(uploaded.status, 201);
  assert.equal(uploaded.body.data.files.length, 1);
  const url = uploaded.body.data.files[0].url;
  assert.match(url, /^\/uploads\/.+\.png$/);

  const fetched = await request(app).get(url);
  assert.equal(fetched.status, 200);
  assert.match(fetched.headers['content-type'], /image\/png/);

  const fakeImage = await adminAgent.post('/api/uploads/images').attach('images', Buffer.from('not really a png'), {
    filename: 'fake.png',
    contentType: 'image/png',
  });
  assert.equal(fakeImage.status, 422);

  const wrongMime = await adminAgent.post('/api/uploads/images').attach('images', PNG_BUFFER, { filename: 'sample.svg', contentType: 'image/svg+xml' });
  assert.equal(wrongMime.status, 422);

  const noFile = await adminAgent.post('/api/uploads/images');
  assert.equal(noFile.status, 400);

  const created = await adminAgent.post('/api/products').send({
    name: 'Upload Test Product',
    shortDescription: 'Tests that uploaded files are cleaned up.',
    description: 'A product used to verify that uploaded images are removed when the product is deleted.',
    price: 100,
    categoryId: 1,
    image: url,
    galleryImages: [],
    makroUrl: 'https://www.makro.co.za/upload-test',
    leroyMerlinUrl: null,
    featured: false,
    rating: 0,
    specs: [],
  });
  assert.equal(created.status, 201);

  const deleted = await adminAgent.delete(`/api/products/${created.body.data.id}`);
  assert.equal(deleted.status, 200);

  const uploadsDir = path.join(serverRoot, 'uploads');
  const filename = path.basename(url);
  const stillExists = await fs
    .access(path.join(uploadsDir, filename))
    .then(() => true)
    .catch(() => false);
  assert.equal(stillExists, false);
});

test('click and view tracking are recorded and analytics reports aggregate them', async () => {
  const beforeSummary = (await adminAgent.get('/api/analytics/summary')).body.data;
  const target = (await request(app).get('/api/products/bosch-drill')).body.data;
  const tv = (await request(app).get('/api/products/samsung-55-smart-tv')).body.data;

  assert.equal((await request(app).post(`/api/products/${target.id}/view`).send({})).status, 204);
  assert.equal((await request(app).post(`/api/products/${target.id}/view`).send({})).status, 204);
  assert.equal((await request(app).post(`/api/products/${target.id}/click`).send({ store: 'MAKRO' })).status, 204);
  assert.equal((await request(app).post(`/api/products/${target.id}/click`).send({ store: 'LEROY_MERLIN' })).status, 204);

  // The TV is not available at Leroy Merlin, so that click must be refused.
  const unavailableClick = await request(app).post(`/api/products/${tv.id}/click`).send({ store: 'LEROY_MERLIN' });
  assert.equal(unavailableClick.status, 400);

  const invalidStore = await request(app).post(`/api/products/${target.id}/click`).send({ store: 'AMAZON' });
  assert.equal(invalidStore.status, 422);
  assert.equal((await request(app).post('/api/products/999999/view').send({})).status, 404);

  const afterSummary = (await adminAgent.get('/api/analytics/summary')).body.data;
  assert.equal(afterSummary.totalViews - beforeSummary.totalViews, 2);
  assert.equal(afterSummary.totalClicks - beforeSummary.totalClicks, 2);

  const clicks = await adminAgent.get('/api/analytics/clicks?days=30');
  assert.equal(clicks.status, 200);
  assert.equal(clicks.body.data.byStore.length, 2);
  assert.equal(clicks.body.data.byStore.reduce((sum, row) => sum + row.count, 0), clicks.body.data.total);
  assert.ok(clicks.body.data.topProducts.length > 0);
  assert.ok(clicks.body.data.topCategories.length > 0);
  assert.ok(clicks.body.data.daily.length >= 30);
  const drillRow = clicks.body.data.topProducts.find((row) => row.product.slug === 'bosch-drill');
  assert.ok(drillRow);
  assert.ok(drillRow.makroClicks >= 1 && drillRow.leroyMerlinClicks >= 1);
  assert.ok(clicks.body.data.recent.some((row) => row.product.slug === 'bosch-drill' && row.storeName === 'LEROY_MERLIN'));

  const views = await adminAgent.get('/api/analytics/views?days=7');
  assert.equal(views.status, 200);
  assert.ok(views.body.data.topProducts.length > 0);
  assert.ok(views.body.data.topCategories.length > 0);
  const viewedDrill = views.body.data.topProducts.find((row) => row.product.slug === 'bosch-drill');
  assert.ok(viewedDrill && viewedDrill.views >= 2);

  const badRange = await adminAgent.get('/api/analytics/clicks?from=2026-12-10T00:00:00.000Z&to=2026-12-01T00:00:00.000Z');
  assert.equal(badRange.status, 422);

  const tooLong = await adminAgent.get('/api/analytics/views?days=3650');
  assert.equal(tooLong.status, 422);
});

test('crawler endpoints expose robots.txt and a sitemap with product and category URLs', async () => {
  const robots = await request(app).get('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.text, /Disallow: \/admin/);
  assert.match(robots.text, /Sitemap: .*\/sitemap\.xml/);

  const sitemap = await request(app).get('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers['content-type'], /application\/xml/);
  assert.match(sitemap.text, /\/product\/bosch-drill/);
  assert.match(sitemap.text, /\/products\?category=tools/);
});
