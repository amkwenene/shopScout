import { useEffect, useState } from 'react';
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { STORE_OPTIONS } from '../../lib/constants';
import { cn } from '../../lib/utils';
import CategoryIcon from '../ui/CategoryIcon';

function FilterBlock({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5">
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <div className="mt-3.5">{children}</div>
    </div>
  );
}

export default function FilterSidebar({
  categories = [],
  filters,
  onSelectCategory,
  onApplyPrice,
  onStoreChange,
  onFeaturedChange,
  onClear,
  activeFilterCount = 0,
  onClose,
}) {
  const [minPrice, setMinPrice] = useState(filters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || '');
  const [priceError, setPriceError] = useState('');

  useEffect(() => {
    setMinPrice(filters.minPrice || '');
    setMaxPrice(filters.maxPrice || '');
    setPriceError('');
  }, [filters.minPrice, filters.maxPrice]);

  const applyPrice = (event) => {
    event.preventDefault();
    const min = minPrice.trim();
    const max = maxPrice.trim();
    if (min !== '' && Number.isNaN(Number(min))) return setPriceError('Enter a valid minimum price.');
    if (max !== '' && Number.isNaN(Number(max))) return setPriceError('Enter a valid maximum price.');
    if (min !== '' && Number(min) < 0) return setPriceError('Prices cannot be negative.');
    if (max !== '' && Number(max) < 0) return setPriceError('Prices cannot be negative.');
    if (min !== '' && max !== '' && Number(min) > Number(max)) return setPriceError('Minimum price cannot be greater than maximum price.');
    setPriceError('');
    return onApplyPrice({ minPrice: min, maxPrice: max });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-brand-600" aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </h2>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button type="button" onClick={onClear} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear all
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} className="rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100 lg:hidden">
              Done
            </button>
          )}
        </div>
      </div>

      <FilterBlock title="Category">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            aria-pressed={!filters.category}
            className={cn(
              'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition',
              !filters.category ? 'bg-brand-50 font-bold text-brand-800' : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900',
            )}
          >
            <span className="inline-flex items-center gap-2.5">
              <span className={cn('inline-flex h-7 w-7 items-center justify-center rounded-lg', !filters.category ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500')}>
                <LayoutGridIcon />
              </span>
              All products
            </span>
            {!filters.category && <Check className="h-4 w-4 text-brand-600" aria-hidden="true" />}
          </button>

          {categories.map((category) => {
            const active = filters.category === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.slug)}
                aria-pressed={active}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition',
                  active ? 'bg-brand-50 font-bold text-brand-800' : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )}
              >
                <span className="inline-flex min-w-0 items-center gap-2.5">
                  <span className={cn('inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500')}>
                    <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{category.name}</span>
                </span>
                <span className={cn('text-xs', active ? 'text-brand-600' : 'text-slate-400')}>{category.productCount}</span>
              </button>
            );
          })}
        </div>
      </FilterBlock>

      <FilterBlock title="Price range (ZAR)">
        <form onSubmit={applyPrice} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="filter-min-price" className="mb-1 block text-xs font-semibold text-slate-500">
                Minimum
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">R</span>
                <input
                  id="filter-min-price"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="0"
                  className="input py-2 pl-7 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="filter-max-price" className="mb-1 block text-xs font-semibold text-slate-500">
                Maximum
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">R</span>
                <input
                  id="filter-max-price"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Any"
                  className="input py-2 pl-7 text-sm"
                />
              </div>
            </div>
          </div>
          {priceError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {priceError}
            </p>
          )}
          <button type="submit" className="btn btn-secondary w-full py-2 text-xs">
            Apply price range
          </button>
        </form>
      </FilterBlock>

      <FilterBlock title="Store availability">
        <div className="space-y-1.5">
          {STORE_OPTIONS.map((option) => {
            const active = (filters.store || '') === option.value;
            return (
              <button
                key={option.value || 'any'}
                type="button"
                onClick={() => onStoreChange(option.value)}
                aria-pressed={active}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition',
                  active ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50',
                )}
              >
                <span className={cn('inline-flex h-4 w-4 items-center justify-center rounded-full border-2', active ? 'border-brand-600' : 'border-slate-300')}>
                  {active && <span className="h-2 w-2 rounded-full bg-brand-600" />}
                </span>
                {option.value === 'makro' && <span className="h-2 w-2 rounded-full bg-makro" aria-hidden="true" />}
                {option.value === 'leroy' && <span className="h-2 w-2 rounded-full bg-leroy" aria-hidden="true" />}
                {option.value === 'both' && (
                  <span className="flex -space-x-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-makro ring-1 ring-white" />
                    <span className="h-2 w-2 rounded-full bg-leroy ring-1 ring-white" />
                  </span>
                )}
                {option.label}
              </button>
            );
          })}
        </div>
      </FilterBlock>

      <FilterBlock title="Highlights">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-slate-600">
          <span>Featured products only</span>
          <input
            type="checkbox"
            checked={filters.featured === 'true'}
            onChange={(event) => onFeaturedChange(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
        </label>
      </FilterBlock>
    </div>
  );
}

function LayoutGridIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}
