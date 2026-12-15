import { Helmet } from 'react-helmet-async';
import { SITE } from '../../lib/constants';

const DEFAULT_DESCRIPTION =
  'Discover products across Electronics, Tools, Furniture, Kitchen, Garden and Fashion & Accessories, then buy directly from trusted partner stores like Makro and Leroy Merlin.';

export default function Seo({ title, description = DEFAULT_DESCRIPTION, path = '/', image, type = 'website', noindex = false, jsonLd }) {
  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} | Discover products. Buy from trusted stores.`;
  const canonicalUrl = `${SITE.url}${path === '/' ? '/' : path}`;
  const imageUrl = image ? (image.startsWith('http') ? image : `${SITE.url}${image}`) : `${SITE.url}/images/seed/samsung-55-smart-tv-1.svg`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:locale" content="en_ZA" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
