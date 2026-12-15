import fs from 'node:fs/promises';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { escapeXml } from './urls.js';

const SITE_NAME = 'ShopScout';
const DEFAULT_DESCRIPTION =
  'Discover products across Electronics, Tools, Furniture, Kitchen, Garden and Fashion & Accessories, then buy directly from trusted partner stores like Makro and Leroy Merlin.';
const DEFAULT_IMAGE = `${env.publicSiteUrl}/images/seed/samsung-55-smart-tv-1.svg`;

function absoluteUrl(url) {
  if (!url) return DEFAULT_IMAGE;
  return url.startsWith('http') ? url : `${env.publicSiteUrl}${url}`;
}

function buildUrl(pathname) {
  return `${env.publicSiteUrl}${pathname === '/' ? '/' : pathname}`;
}

/**
 * Injects route-specific title, description, canonical, Open Graph, Twitter
 * and Product JSON-LD tags into the built index.html. This lets search and
 * social crawlers that do not execute JavaScript see accurate metadata, while
 * React Helmet takes over and keeps tags updated in the browser.
 */
function injectMeta(html, meta) {
  const title = `${meta.title} | ${SITE_NAME}`;
  const description = meta.description || DEFAULT_DESCRIPTION;
  const image = absoluteUrl(meta.image);
  const url = meta.url || null;

  let output = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title data-rh="true">${escapeXml(title)}</title>`);
  output = output.replace(
    /<meta\s+name="description"[\s\S]*?>/i,
    `<meta name="description" content="${escapeXml(description)}" data-rh="true" />`,
  );

  const tags = [];
  if (meta.noindex) tags.push('<meta name="robots" content="noindex, nofollow" data-rh="true" />');
  if (url) tags.push(`<link rel="canonical" href="${escapeXml(url)}" data-rh="true" />`);
  tags.push(`<meta property="og:site_name" content="${SITE_NAME}" data-rh="true" />`);
  tags.push('<meta property="og:locale" content="en_ZA" data-rh="true" />');
  tags.push(`<meta property="og:type" content="${escapeXml(meta.type || 'website')}" data-rh="true" />`);
  tags.push(`<meta property="og:title" content="${escapeXml(title)}" data-rh="true" />`);
  tags.push(`<meta property="og:description" content="${escapeXml(description)}" data-rh="true" />`);
  if (url) tags.push(`<meta property="og:url" content="${escapeXml(url)}" data-rh="true" />`);
  tags.push(`<meta property="og:image" content="${escapeXml(image)}" data-rh="true" />`);
  tags.push('<meta name="twitter:card" content="summary_large_image" data-rh="true" />');
  tags.push(`<meta name="twitter:title" content="${escapeXml(title)}" data-rh="true" />`);
  tags.push(`<meta name="twitter:description" content="${escapeXml(description)}" data-rh="true" />`);
  tags.push(`<meta name="twitter:image" content="${escapeXml(image)}" data-rh="true" />`);

  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json" data-rh="true">${json}</script>`);
  }

  return output.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
}

async function resolveMeta(req) {
  const pathname = req.path;

  const productMatch = pathname.match(/^\/product\/([^/]+)\/?$/);
  if (productMatch) {
    let slug;
    try {
      slug = decodeURIComponent(productMatch[1]);
    } catch {
      slug = productMatch[1];
    }

    const product = await prisma.product.findUnique({
      where: { slug },
      select: {
        name: true,
        slug: true,
        shortDescription: true,
        description: true,
        image: true,
        category: { select: { name: true } },
      },
    });

    if (!product) {
      return {
        status: 404,
        meta: {
          title: 'Product not found',
          description: 'The product you are looking for could not be found on ShopScout.',
          noindex: true,
        },
      };
    }

    const url = buildUrl(`/product/${encodeURIComponent(product.slug)}`);
    return {
      status: 200,
      meta: {
        title: product.name,
        description: product.shortDescription || product.description.slice(0, 160),
        image: product.image,
        url,
        type: 'product',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.shortDescription || product.description.slice(0, 160),
          image: [absoluteUrl(product.image)],
          category: product.category?.name,
          url,
        },
      },
    };
  }

  if (pathname === '/products' && typeof req.query.category === 'string' && req.query.category) {
    const category = await prisma.category.findUnique({
      where: { slug: req.query.category },
      select: { name: true, slug: true },
    });
    if (category) {
      return {
        status: 200,
        meta: {
          title: `${category.name} products`,
          description: `Browse ${category.name.toLowerCase()} products on ${SITE_NAME}. Compare options and buy directly from Makro or Leroy Merlin.`,
          url: buildUrl(`/products?category=${encodeURIComponent(category.slug)}`),
          type: 'website',
        },
      };
    }
  }

  return { status: 200, meta: null };
}

export async function renderSpaHtml(req, indexHtmlPath) {
  const html = await fs.readFile(indexHtmlPath, 'utf8');
  let result = { status: 200, meta: null };
  try {
    result = await resolveMeta(req);
  } catch (error) {
    // Metadata enrichment must never prevent the SPA from loading.
    console.error('Could not resolve SEO metadata:', error.message);
  }
  if (!result.meta) return { html, status: result.status };
  return { html: injectMeta(html, result.meta), status: result.status };
}
