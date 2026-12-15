import { Link } from 'react-router-dom';
import { Sparkles, Star } from 'lucide-react';
import { cn, formatCurrency, formatRating } from '../../lib/utils';
import CategoryIcon from '../ui/CategoryIcon';
import StoreBadges from './StoreBadges';
import StoreButtons from './StoreButtons';

export default function ProductCard({ product, priority = false, className }) {
  const rating = Number(product.rating) || 0;

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-cardHover',
        className,
      )}
    >
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-slate-100 focus-visible:ring-offset-0"
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          width="1200"
          height="900"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0">
          {product.featured && (
            <span className="chip absolute left-2.5 top-2.5 bg-accent-400 text-[11px] text-brand-950 shadow-sm sm:left-3 sm:top-3 sm:text-xs">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Featured
            </span>
          )}
          {product.category && (
            <span className="chip absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] bg-white/95 text-[11px] text-slate-700 shadow-sm ring-1 ring-slate-900/5 backdrop-blur sm:bottom-3 sm:left-3 sm:text-xs">
              <CategoryIcon name={product.category.icon} className="h-3 w-3 shrink-0 text-brand-600" />
              <span className="truncate">{product.category.name}</span>
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
          <Link to={`/product/${product.slug}`} className="line-clamp-2 transition hover:text-brand-700">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500 sm:text-sm">{product.shortDescription}</p>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
          <span className="text-lg font-extrabold tracking-tight text-brand-950 sm:text-xl">{formatCurrency(product.price)}</span>
          <span
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700"
            aria-label={rating > 0 ? `Rated ${rating.toFixed(1)} out of 5` : 'Not rated yet'}
          >
            <Star className={cn('h-3.5 w-3.5', rating > 0 ? 'fill-accent-400 text-accent-400' : 'text-slate-300')} aria-hidden="true" />
            {formatRating(rating)}
          </span>
        </div>

        <StoreBadges product={product} className="mt-3 min-h-[26px]" />

        <StoreButtons product={product} className="mt-auto pt-4" />
      </div>
    </article>
  );
}
