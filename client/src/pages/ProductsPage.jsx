import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, PackageSearch, SlidersHorizontal, X } from 'lucide-react';
import { useCategories, useProducts } from '../api/queries';
import { PRODUCTS_PAGE_SIZE, SORT_OPTIONS, STORE_OPTIONS } from '../lib/constants';
import { cn, formatCurrency } from '../lib/utils';
import Seo from '../components/ui/Seo';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { ProductGridSkeleton } from '../components/ui/Skeletons';
import SearchBar from '../components/products/SearchBar';
import FilterSidebar from '../components/products/FilterSidebar';
import ProductGrid from '../components/products/ProductGrid';
import Pagination from '../components/products/Pagination';

function readFilters(searchParams) {
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = Number.parseInt(searchParams.get('page') || '1', 10);
  return {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    store: searchParams.get('store') || '',
    featured: searchParams.get('featured') === 'true' ? 'true' : '',
    sort: SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : 'newest',
    page: Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1,
  };
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data || [];
  const selectedCategory = categories.find((category) => category.slug === filters.category);

  const updateParams = useCallback(
    (patch, options = {}) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([key, value]) => {
        const isDefault =
          value === undefined ||
          value === null ||
          value === '' ||
          (key === 'sort' && value === 'newest') ||
          (key === 'page' && Number(value) <= 1) ||
          (key === 'featured' && value !== 'true');
        if (isDefault) next.delete(key);
        else next.set(key, String(value));
      });
      if (options.resetPage !== false && !('page' in patch)) next.delete('page');
      setSearchParams(next, { replace: options.replace ?? true });
    },
    [searchParams, setSearchParams],
  );

  useEffect(() => {
    if (!mobileFiltersOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event) => {
      if (event.key === 'Escape') setMobileFiltersOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileFiltersOpen]);

  const queryParams = useMemo(() => {
    const params = { page: filters.page, limit: PRODUCTS_PAGE_SIZE, sort: filters.sort };
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.minPrice !== '') params.minPrice = filters.minPrice;
    if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice;
    if (filters.store) params.store = filters.store;
    if (filters.featured === 'true') params.featured = 'true';
    return params;
  }, [filters]);

  const productsQuery = useProducts(queryParams);
  const { data, isLoading, isError, error, refetch, isFetching } = productsQuery;
  const products = data?.data || [];
  const meta = data?.meta || { total: 0, totalPages: 0, page: filters.page };

  const activeFilterCount = [filters.category, filters.minPrice || filters.maxPrice, filters.store, filters.featured === 'true' ? '1' : ''].filter(Boolean).length;

  const clearFilters = () => updateParams({ category: '', minPrice: '', maxPrice: '', store: '', featured: '' });
  const clearAll = () => updateParams({ search: '', category: '', minPrice: '', maxPrice: '', store: '', featured: '', sort: 'newest' });
  const hasAnyFilter = Boolean(filters.search || activeFilterCount);

  const chips = [];
  if (filters.search) chips.push({ key: 'search', label: `Search: “${filters.search}”`, remove: () => updateParams({ search: '' }) });
  if (filters.category) chips.push({ key: 'category', label: selectedCategory?.name || filters.category, remove: () => updateParams({ category: '' }) });
  if (filters.minPrice !== '' || filters.maxPrice !== '') {
    const min = filters.minPrice !== '' ? formatCurrency(filters.minPrice) : 'R0.00';
    const max = filters.maxPrice !== '' ? formatCurrency(filters.maxPrice) : 'No max';
    chips.push({ key: 'price', label: `${min} – ${max}`, remove: () => updateParams({ minPrice: '', maxPrice: '' }) });
  }
  if (filters.store) {
    const storeOption = STORE_OPTIONS.find((option) => option.value === filters.store);
    chips.push({ key: 'store', label: storeOption?.label || filters.store, remove: () => updateParams({ store: '' }) });
  }
  if (filters.featured === 'true') chips.push({ key: 'featured', label: 'Featured only', remove: () => updateParams({ featured: '' }) });

  let heading = 'All products';
  if (filters.search) heading = `Search results for “${filters.search}”`;
  else if (selectedCategory) heading = selectedCategory.name;
  else if (filters.featured === 'true') heading = 'Featured products';
  else if (filters.store === 'both') heading = 'Available at both stores';
  else if (filters.store === 'makro') heading = 'Available at Makro';
  else if (filters.store === 'leroy') heading = 'Available at Leroy Merlin';
  else if (filters.sort === 'popular') heading = 'Popular products';
  else if (filters.sort === 'newest') heading = 'Latest products';

  const subtitle = filters.search
    ? 'Browse the products that match your search. Refine the list with the filters.'
    : selectedCategory
      ? `Explore ${selectedCategory.name.toLowerCase()} products from Makro, Leroy Merlin and more.`
      : 'Browse every product on ShopScout. Filter by category, price or store to narrow things down.';

  const handlePageChange = (nextPage) => {
    updateParams({ page: nextPage }, { resetPage: false, replace: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filterProps = {
    categories,
    filters,
    activeFilterCount,
    onSelectCategory: (slug) => updateParams({ category: slug }),
    onApplyPrice: ({ minPrice, maxPrice }) => updateParams({ minPrice, maxPrice }),
    onStoreChange: (store) => updateParams({ store }),
    onFeaturedChange: (checked) => updateParams({ featured: checked ? 'true' : '' }),
    onClear: clearFilters,
  };

  return (
    <>
      <Seo
        title={filters.category && selectedCategory ? `${selectedCategory.name} products` : filters.search ? `Search: ${filters.search}` : 'All products'}
        description={`${subtitle} Buy directly from Makro or Leroy Merlin.`}
        path="/products"
        noindex={Boolean(filters.search)}
      />

      {/* Compact page header */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="container-page py-5 sm:py-7">
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
              <li>
                <Link to="/" className="transition hover:text-brand-700">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
              </li>
              <li>
                {selectedCategory && !filters.search ? (
                  <Link to="/products" className="transition hover:text-brand-700">
                    Products
                  </Link>
                ) : (
                  <span className="text-slate-700" aria-current="page">
                    Products
                  </span>
                )}
              </li>
              {selectedCategory && !filters.search && (
                <>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                  </li>
                  <li className="font-semibold text-slate-800" aria-current="page">
                    {selectedCategory.name}
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Product catalogue</p>
              <h1 className="mt-1.5 break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{heading}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{subtitle}</p>
            </div>
            <SearchBar
              id="catalogue-search"
              initialValue={filters.search}
              onSearch={(query) => updateParams({ search: query })}
              placeholder="Search within products…"
              className="w-full lg:max-w-md"
            />
          </div>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-8">
          {/* Desktop filters */}
          <aside className="hidden lg:block" aria-label="Product filters">
            <div className="sticky top-6">{<FilterSidebar {...filterProps} />}</div>
          </aside>

          <div className="min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="btn btn-secondary py-2 text-xs lg:hidden"
                  aria-expanded={mobileFiltersOpen}
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <p className="text-sm text-slate-500" aria-live="polite">
                  {isLoading ? (
                    'Loading products…'
                  ) : (
                    <>
                      <span className="font-bold text-slate-800">{meta.total}</span> {meta.total === 1 ? 'product' : 'products'} found
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-products" className="shrink-0 text-xs font-semibold text-slate-500">
                  Sort by
                </label>
                <select
                  id="sort-products"
                  value={filters.sort}
                  onChange={(event) => updateParams({ sort: event.target.value })}
                  className="input w-auto min-w-[10.5rem] py-2 pr-8 text-sm font-semibold"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active filter chips */}
            {chips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.remove}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800 transition hover:border-brand-300 hover:bg-brand-100"
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    <span className="truncate">{chip.label}</span>
                    <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ))}
                <button type="button" onClick={hasAnyFilter ? clearAll : clearFilters} className="px-1.5 py-1.5 text-xs font-bold text-slate-500 underline-offset-2 transition hover:text-brand-700 hover:underline">
                  Clear all
                </button>
              </div>
            )}

            {/* Results */}
            <div className={cn('mt-5 transition-opacity', isFetching && !isLoading && 'opacity-60')} aria-busy={isFetching}>
              {isLoading ? (
                <ProductGridSkeleton count={9} />
              ) : isError ? (
                <ErrorState message={error?.response?.data?.message || 'We could not load products right now. Please try again.'} onRetry={refetch} />
              ) : products.length === 0 ? (
                <EmptyState
                  icon={PackageSearch}
                  title="No products match your filters"
                  description="Try a different search term, widen your price range, or clear a few filters to see more products."
                  action={
                    <button type="button" onClick={clearAll} className="btn btn-primary">
                      Clear all filters
                    </button>
                  }
                />
              ) : (
                <>
                  <ProductGrid products={products} priorityCount={4} />
                  <Pagination page={meta.page || filters.page} totalPages={meta.totalPages} onChange={handlePageChange} className="mt-10" />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Close filters"
            tabIndex={-1}
          />
          <aside className="absolute inset-y-0 right-0 flex w-[min(23rem,92vw)] animate-slide-in-right flex-col bg-slate-50 shadow-2xl" aria-label="Product filters">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5">
              <p className="text-sm font-extrabold text-slate-900">Refine products</p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterSidebar {...filterProps} onClose={() => setMobileFiltersOpen(false)} />
            </div>
            <div className="border-t border-slate-200 bg-white p-4">
              <button type="button" onClick={() => setMobileFiltersOpen(false)} className="btn btn-primary w-full">
                Show {meta.total} {meta.total === 1 ? 'product' : 'products'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
