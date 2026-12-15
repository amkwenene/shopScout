import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { apiLimiter } from './middleware/rateLimit.js';
import apiRoutes from './routes/index.js';
import { ApiError } from './utils/ApiError.js';
import { renderSpaHtml } from './utils/spaMeta.js';
import { escapeXml } from './utils/urls.js';

function buildContentSecurityPolicy() {
  return {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      // Only upgrade requests when the site is actually served over HTTPS.
      upgradeInsecureRequests: env.cookieSecure ? [] : null,
    },
  };
}

function robotsTxt() {
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api',
    'Disallow: /login',
    'Disallow: /register',
    '',
    `Sitemap: ${env.publicSiteUrl}/sitemap.xml`,
    '',
  ];
  return lines.join('\n');
}

async function sitemapXml() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ select: { slug: true, updatedAt: true }, orderBy: { createdAt: 'desc' } }),
    prisma.category.findMany({ select: { slug: true }, orderBy: { id: 'asc' } }),
  ]);

  const base = env.publicSiteUrl;
  const staticPaths = ['/', '/products', '/about', '/contact', '/terms', '/privacy'];
  const urls = staticPaths.map((urlPath) => ({ loc: `${base}${urlPath === '/' ? '' : urlPath}` }));

  for (const category of categories) {
    urls.push({ loc: `${base}/products?category=${encodeURIComponent(category.slug)}` });
  }
  for (const product of products) {
    urls.push({ loc: `${base}/product/${encodeURIComponent(product.slug)}`, lastmod: product.updatedAt.toISOString() });
  }

  const entries = urls
    .map(
      ({ loc, lastmod }) =>
        `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.trustProxy) app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: env.isProduction ? buildContentSecurityPolicy() : false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      strictTransportSecurity: env.cookieSecure ? undefined : false,
    }),
  );

  if (env.corsOrigins.length > 0) {
    app.use(
      cors({
        origin(origin, callback) {
          // Same-origin requests, server-to-server calls and curl send no Origin.
          if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
          return callback(ApiError.forbidden('Origin is not allowed by CORS policy.'));
        },
        credentials: true,
      }),
    );
  }

  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  // Uploaded images
  app.use(
    '/uploads',
    express.static(env.uploadDir, {
      fallthrough: true,
      maxAge: '7d',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      },
    }),
  );
  app.use('/uploads', (_req, res) => {
    res.status(404).json({ success: false, message: 'Image not found.' });
  });

  // Health check for containers and uptime monitors
  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ success: true, data: { status: 'ok', uptime: Math.round(process.uptime()) } });
    } catch {
      res.status(503).json({ success: false, message: 'Service unavailable.' });
    }
  });

  // Crawler files (also proxied by Vite during development)
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(robotsTxt());
  });
  app.get('/sitemap.xml', async (_req, res, next) => {
    try {
      res.type('application/xml').send(await sitemapXml());
    } catch (error) {
      next(error);
    }
  });

  // REST API
  app.use('/api', apiLimiter, apiRoutes);
  app.use('/api', notFoundHandler);

  // Built React application (production)
  const indexHtml = path.join(env.clientDistPath, 'index.html');
  const hasClientBuild = fs.existsSync(indexHtml);

  app.use(
    express.static(env.clientDistPath, {
      index: false,
      fallthrough: true,
      setHeaders(res, filePath) {
        if (path.basename(filePath) === 'index.html') {
          res.setHeader('Cache-Control', 'no-cache');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    }),
  );

  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/images/') || req.path.startsWith('/assets/')) {
      return res.status(404).type('text/plain').send('Not found');
    }
    if (!hasClientBuild) {
      return res.status(503).json({
        success: false,
        message: 'Frontend build not found. Run "npm run build" from the project root, or use the Vite dev server.',
      });
    }
    try {
      const { html, status } = await renderSpaHtml(req, indexHtml);
      res.setHeader('Cache-Control', 'no-cache');
      return res.status(status).type('html').send(html);
    } catch (error) {
      return next(error);
    }
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
