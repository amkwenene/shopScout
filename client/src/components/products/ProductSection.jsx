import { Link } from 'react-router-dom';
import { ArrowRight, PackageSearch } from 'lucide-react';
import { cn } from '../../lib/utils';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import { ProductGridSkeleton } from '../ui/Skeletons';
import ProductGrid from './ProductGrid';

export default function ProductSection({
  id,
  eyebrow,
  title,
  subtitle,
  linkTo,
  linkLabel = 'View all',
  query,
  skeletonCount = 8,
  priorityCount = 0,
  emptyTitle = 'No products yet',
  emptyMessage = 'New products are added regularly. Check back soon or explore another section.',
  className,
  contentClassName,
}) {
  const { data, isLoading, isError, error, refetch, isFetching } = query;
  const products = data?.data || [];

  return (
    <section id={id} className={cn('py-12 sm:py-16', className)} aria-labelledby={id ? `${id}-heading` : undefined}>
      <div className="container-page">
        <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {eyebrow && <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>}
            <h2 id={id ? `${id}-heading` : undefined} className="section-heading">
              {title}
            </h2>
            {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">{subtitle}</p>}
          </div>
          {linkTo && (
            <Link
              to={linkTo}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg px-1 py-1 text-sm font-bold text-brand-700 transition hover:text-brand-900 sm:self-auto"
            >
              {linkLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className={contentClassName}>
          {isLoading ? (
            <ProductGridSkeleton count={skeletonCount} />
          ) : isError ? (
            <ErrorState message={error?.response?.data?.message || 'We could not load these products right now.'} onRetry={refetch} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title={emptyTitle}
              description={emptyMessage}
              action={
                linkTo ? (
                  <Link to={linkTo} className="btn btn-primary">
                    {linkLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null
              }
            />
          ) : (
            <div className={cn('transition-opacity', isFetching && 'opacity-70')}>
              <ProductGrid products={products} priorityCount={priorityCount} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
