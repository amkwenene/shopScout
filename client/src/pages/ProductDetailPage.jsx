import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, CircleCheck, PackageSearch, ShieldCheck, Store } from 'lucide-react';
import { useProduct, useProducts } from '../api/queries';
import { trackView } from '../api/services';
import { SITE } from '../lib/constants';
import { formatCurrency, formatRating } from '../lib/utils';
import Seo from '../components/ui/Seo';
import CategoryIcon from '../components/ui/CategoryIcon';
import RatingStars from '../components/ui/RatingStars';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { ProductDetailsSkeleton } from '../components/ui/Skeletons';
import ImageGallery from '../components/products/ImageGallery';
import StoreButtons from '../components/products/StoreButtons';
import ProductSection from '../components/products/ProductSection';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { data: product, isLoading, isError, error, refetch } = useProduct(slug);

  const categorySlug = product?.category?.slug;
  const similarQuery = useProducts(
    { category: categorySlug, sort: 'popular', limit: 6 },
    { enabled: Boolean(categorySlug) },
  );
  const similarProducts = (similarQuery.data?.data || []).filter((item) => item.id !== product?.id).slice(0, 4);

  // Record a view once per product per browser session. The session guard also
  // prevents React StrictMode's development double-effect from double counting.
  useEffect(() => {
    if (!product?.id) return;
    const key = `shopscout:viewed:${product.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // Storage can be unavailable in private modes; tracking still proceeds.
    }
    trackView(product.id);
  }, [product?.id]);

  if (isLoading) {
    return (
      <>
        <Seo title="Loading product…" noindex />
        <ProductDetailsSkeleton />
      </>
    );
  }

  if (isError) {
    const isNotFound = error?.response?.status === 404;
    return (
      <>
        <Seo title={isNotFound ? 'Product not found' : 'Product unavailable'} noindex />
        <div className="container-page py-16 sm:py-24">
          {isNotFound ? (
            <EmptyState
              icon={PackageSearch}
              title="Product not found"
              description="This product may have been removed or the link may be incorrect. Explore the catalogue to find something similar."
              action={
                <Link to="/products" className="btn btn-primary">
                  Browse all products
                </Link>
              }
            />
          ) : (
            <ErrorState title="We could not load this product" message={error?.response?.data?.message || 'Please try again in a moment.'} onRetry={refetch} />
          )}
        </div>
      </>
    );
  }

  if (!product) return null;

  const category = product.category;
  const rating = Number(product.rating) || 0;
  const paragraphs = String(product.description || '')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const specs = Array.isArray(product.specs) ? product.specs : [];
  const absoluteImage = (url) => (url?.startsWith('http') ? url : `${SITE.url}${url}`);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.description,
    image: [product.image, ...(product.galleryImages || [])].filter(Boolean).map(absoluteImage),
    category: category?.name,
    url: `${SITE.url}/product/${product.slug}`,
    productID: String(product.id),
  };

  const showSimilar = similarQuery.isLoading || similarQuery.isError || similarProducts.length > 0;
  const similarQueryForSection = {
    ...similarQuery,
    data: similarQuery.data ? { ...similarQuery.data, data: similarProducts } : similarQuery.data,
  };

  return (
    <>
      <Seo
        title={product.name}
        description={product.shortDescription || `Discover ${product.name} on ShopScout and buy from Makro or Leroy Merlin.`}
        path={`/product/${product.slug}`}
        image={product.image}
        type="product"
        jsonLd={jsonLd}
      />

      <div className="border-b border-slate-200/80 bg-white">
        <div className="container-page py-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
              <li>
                <Link to="/" className="transition hover:text-brand-700">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
              </li>
              {category && (
                <>
                  <li>
                    <Link to={`/products?category=${category.slug}`} className="transition hover:text-brand-700">
                      {category.name}
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                  </li>
                </>
              )}
              <li className="max-w-[16rem] truncate font-semibold text-slate-800 sm:max-w-md" aria-current="page">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="container-page py-6 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <ImageGallery product={product} />
          </div>

          <div className="min-w-0">
            {category && (
              <Link
                to={`/products?category=${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-100 transition hover:bg-brand-100"
              >
                <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />
                {category.name}
              </Link>
            )}

            <h1 className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">{product.name}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <RatingStars value={rating} size="lg" showValue={false} />
              <span className="text-sm font-semibold text-slate-700">{rating > 0 ? `${formatRating(rating)} out of 5` : 'Not rated yet'}</span>
              <span className="text-slate-300" aria-hidden="true">
                •
              </span>
              <span className="text-xs font-medium text-slate-500">Product #{String(product.id).padStart(4, '0')}</span>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Indicative price</p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">{formatCurrency(product.price)}</p>
                </div>
                <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
                  <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {product.featured ? 'Featured pick' : 'Available now'}
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Prices and availability are set by the partner store. The final price is confirmed on Makro or Leroy Merlin before you pay.
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">{product.shortDescription}</p>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Store className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Where to buy
                </h2>
                <StoreButtons product={product} size="lg" className="mt-3" />
                <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  You will complete your purchase securely on the partner store’s website. ShopScout never asks for card details and does not add any fees.
                </p>
              </div>
            </div>

            <ul className="mt-5 grid gap-2.5 text-sm text-slate-600 sm:grid-cols-3">
              {['Official partner links', 'No extra mark-up', 'Secure store checkout'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CircleCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <span className="text-xs font-semibold">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Description & specifications */}
        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-3 lg:gap-8">
          <section className="card p-5 sm:p-7 lg:col-span-2" aria-labelledby="description-heading">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">The details</p>
            <h2 id="description-heading" className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Product description
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-[15px]">
              {paragraphs.length > 0 ? (
                paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              ) : (
                <p>A full description for this product is not available yet.</p>
              )}
            </div>
          </section>

          <section className="card p-5 sm:p-7" aria-labelledby="specifications-heading">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">At a glance</p>
            <h2 id="specifications-heading" className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Specifications
            </h2>
            {specs.length > 0 ? (
              <dl className="mt-4 divide-y divide-slate-100">
                {specs.map((spec, index) => (
                  <div key={`${spec.label}-${index}`} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 py-3 text-sm">
                    <dt className="font-semibold text-slate-500">{spec.label}</dt>
                    <dd className="font-medium text-slate-800">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-6 text-slate-500">Specifications for this product will be added soon.</p>
            )}
          </section>
        </div>
      </div>

      {showSimilar && (
        <ProductSection
          id="similar"
          eyebrow="You might also like"
          title="Similar products"
          subtitle={category ? `More picks from ${category.name}.` : 'Other products worth exploring.'}
          linkTo={category ? `/products?category=${category.slug}` : '/products'}
          linkLabel={category ? `View all ${category.name}` : 'View all products'}
          query={similarQueryForSection}
          skeletonCount={4}
          emptyTitle="No similar products yet"
          emptyMessage="Explore the full catalogue for more ideas."
          className="border-t border-slate-200/80 bg-white"
        />
      )}
    </>
  );
}
