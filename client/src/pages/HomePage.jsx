import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { useCategories, useProducts } from '../api/queries';
import { SITE } from '../lib/constants';
import Seo from '../components/ui/Seo';
import HeroBanner from '../components/home/HeroBanner';
import HowItWorks from '../components/home/HowItWorks';
import ProductSection from '../components/products/ProductSection';
import CategoryCard from '../components/products/CategoryCard';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { CategoryGridSkeleton } from '../components/ui/Skeletons';

export default function HomePage() {
  const categoriesQuery = useCategories();
  const featuredQuery = useProducts({ featured: 'true', limit: 8, sort: 'newest' });
  const latestQuery = useProducts({ sort: 'newest', limit: 8 });
  const popularQuery = useProducts({ sort: 'popular', limit: 8 });

  const { data: categories = [], isLoading, isError, refetch } = categoriesQuery;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    description: 'Discover products across categories and buy directly from Makro or Leroy Merlin.',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE.url}/products?search={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <Seo
        title="Discover products. Buy from trusted stores."
        description="Browse hand-picked products across Electronics, Tools, Furniture, Kitchen, Garden and Fashion & Accessories, compare specs and buy directly from Makro or Leroy Merlin."
        path="/"
        jsonLd={jsonLd}
      />

      <HeroBanner />
      <HowItWorks />

      {/* Categories */}
      <section className="py-12 sm:py-16" aria-labelledby="categories-heading">
        <div className="container-page">
          <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Shop your way</p>
              <h2 id="categories-heading" className="section-heading">
                Browse by category
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
                From smart home upgrades to weekend DIY projects, start with the category that fits your list.
              </p>
            </div>
            <Link to="/products" className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-bold text-brand-700 transition hover:text-brand-900 sm:self-auto">
              View all products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <CategoryGridSkeleton count={6} />
          ) : isError ? (
            <ErrorState message="We could not load the categories right now." onRetry={refetch} />
          ) : categories.length === 0 ? (
            <EmptyState
              icon={LayoutGrid}
              title="No categories yet"
              description="Product categories will appear here as soon as they are added in the admin panel."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
              {categories.map((category, index) => (
                <CategoryCard key={category.id} category={category} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ProductSection
        id="featured"
        eyebrow="Hand-picked for you"
        title="Featured products"
        subtitle="Standout picks our team thinks are worth a closer look."
        linkTo="/products?featured=true"
        query={featuredQuery}
        priorityCount={4}
        emptyTitle="No featured products yet"
        emptyMessage="Flag a product as featured in the admin panel and it will appear here."
        className="border-y border-slate-200/80 bg-white"
      />

      <ProductSection
        id="latest"
        eyebrow="Just landed"
        title="Latest products"
        subtitle="Fresh additions to the ShopScout catalogue."
        linkTo="/products?sort=newest"
        query={latestQuery}
        emptyTitle="No products yet"
        emptyMessage="Add your first product in the admin panel to see it here."
      />

      <ProductSection
        id="popular"
        eyebrow="What people are viewing"
        title="Popular products"
        subtitle="The products shoppers are exploring most on ShopScout right now."
        linkTo="/products?sort=popular"
        query={popularQuery}
        emptyTitle="No popular products yet"
        emptyMessage="Once shoppers start viewing products, the most popular ones will show up here."
        className="border-y border-slate-200/80 bg-white"
      />

      {/* Closing CTA */}
      <section className="py-12 sm:py-16" aria-labelledby="cta-heading">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 px-6 py-10 text-white shadow-soft sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14">
            <div className="absolute inset-0 bg-hero-grid opacity-60" aria-hidden="true" />
            <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-accent-400/20 blur-3xl" aria-hidden="true" />
            <div className="relative max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-300">Ready when you are</p>
              <h2 id="cta-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Find your next favourite thing in minutes.
              </h2>
              <p className="mt-3 text-sm leading-6 text-brand-100/85">
                Browse the full catalogue, filter by category, price or store, and head straight to the partner store when you are ready to buy.
              </p>
            </div>
            <div className="relative mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              <Link to="/products" className="btn btn-primary px-5 py-3">
                Browse all products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/about" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15">
                How ShopScout works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
