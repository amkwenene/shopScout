import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, PackageSearch, Pencil, PlusCircle, Search, Trash2, X } from 'lucide-react';
import { productsApi } from '../../api/services';
import { getErrorMessage } from '../../api/client';
import { useProducts } from '../../api/queries';
import { useToast } from '../../context/ToastContext';
import { formatCompact, formatCurrency, formatDate } from '../../lib/utils';
import Seo from '../../components/ui/Seo';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Pagination from '../../components/products/Pagination';
import { ConfirmDialog } from '../../components/ui/Modal';
import { TableSkeleton } from '../../components/ui/Skeletons';

const PAGE_SIZE = 8;

function StoreLinkPill({ available, store }) {
  const makro = store === 'makro';
  const label = makro ? 'Makro' : 'Leroy Merlin';
  return (
    <span
      title={available ? `${label} link is active` : `No ${label} link`}
      className={
        available
          ? `chip ${makro ? 'bg-makro-light text-makro-dark ring-1 ring-inset ring-makro/15' : 'bg-leroy-light text-leroy-dark ring-1 ring-inset ring-leroy/15'}`
          : 'chip border border-dashed border-slate-200 bg-slate-50 text-slate-400'
      }
    >
      {available ? <Check className="h-3 w-3" aria-hidden="true" /> : <X className="h-3 w-3" aria-hidden="true" />}
      {label}
      <span className="sr-only">{available ? 'link active' : 'link missing'}</span>
    </span>
  );
}

export default function AdminProductsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error, refetch, isFetching } = useProducts({
    page,
    limit: PAGE_SIZE,
    sort: 'newest',
    ...(query ? { search: query } : {}),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => productsApi.remove(id),
    onSuccess: (_result, _id) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success(`“${deleteTarget?.name}” was deleted from the catalogue.`, { title: 'Product deleted' });
      setDeleteTarget(null);
      if ((data?.data?.length || 0) === 1 && page > 1) setPage((current) => current - 1);
    },
    onError: (deleteError) => {
      toast.error(getErrorMessage(deleteError, 'We could not delete this product. Please try again.'));
    },
  });

  const products = data?.data || [];
  const meta = data?.meta || { total: 0, totalPages: 0, page };
  const start = meta.total === 0 ? 0 : (meta.page - 1) * PAGE_SIZE + 1;
  const end = Math.min(meta.page * PAGE_SIZE, meta.total);

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl">
      <Seo title="Manage products" noindex />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Products</h1>
          <p className="mt-1.5 text-sm text-slate-500">Add, edit and remove listings in the public catalogue.</p>
        </div>
        <Link to="/admin/products/new" className="btn btn-primary shrink-0 self-start py-2.5 text-sm sm:self-auto">
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add product
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="relative w-full sm:max-w-sm">
            <label htmlFor="admin-products-search" className="sr-only">
              Search products
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="admin-products-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by product name…"
              className="input py-2.5 pl-10 pr-10 text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Clear product search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs font-medium text-slate-500" aria-live="polite">
            {isLoading ? 'Loading products…' : meta.total === 0 ? 'No products to show' : `Showing ${start}–${end} of ${meta.total} products`}
            {query && <span className="text-slate-400"> · results for “{query}”</span>}
          </p>
        </div>

        {isLoading ? (
          <div className="p-5 sm:p-6">
            <TableSkeleton rows={PAGE_SIZE} columns={5} />
          </div>
        ) : isError ? (
          <div className="p-5 sm:p-6">
            <ErrorState message={error?.response?.data?.message || 'We could not load the product list.'} onRetry={refetch} />
          </div>
        ) : products.length === 0 ? (
          <div className="p-5 sm:p-6">
            {query ? (
              <EmptyState
                icon={PackageSearch}
                title={`No products match “${query}”`}
                description="Try a shorter or different search term, or clear the search to see every product."
                action={
                  <button type="button" onClick={() => setSearchInput('')} className="btn btn-secondary">
                    Clear search
                  </button>
                }
                className="border-0 bg-slate-50/60"
              />
            ) : (
              <EmptyState
                icon={PackageSearch}
                title="No products yet"
                description="Create your first listing to start advertising products on ShopScout."
                action={
                  <Link to="/admin/products/new" className="btn btn-primary">
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Add product
                  </Link>
                }
                className="border-0 bg-slate-50/60"
              />
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className={`hidden overflow-x-auto transition-opacity md:block ${isFetching ? 'opacity-60' : ''}`}>
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th scope="col" className="px-6 py-3.5">Product</th>
                    <th scope="col" className="px-3 py-3.5">Category</th>
                    <th scope="col" className="px-3 py-3.5">Price</th>
                    <th scope="col" className="px-3 py-3.5">Store links</th>
                    <th scope="col" className="px-3 py-3.5">Engagement</th>
                    <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr key={product.id} className="align-middle transition hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={product.image} alt="" width="72" height="54" loading="lazy" className="h-[54px] w-[72px] shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover" />
                          <div className="min-w-0">
                            <p className="max-w-[15rem] truncate font-bold text-slate-900">{product.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                              {product.featured && <span className="chip bg-accent-100 px-2 py-0.5 text-[10px] text-amber-800">Featured</span>}
                              <span>Added {formatDate(product.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4">
                        <span className="chip bg-brand-50 text-brand-800">{product.category?.name || 'Uncategorised'}</span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 font-bold text-slate-800">{formatCurrency(product.price)}</td>
                      <td className="px-3 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <StoreLinkPill available={Boolean(product.makroUrl)} store="makro" />
                          <StoreLinkPill available={Boolean(product.leroyMerlinUrl)} store="leroy" />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500">
                        <span className="font-bold text-slate-800">{formatCompact(product.viewCount)}</span> views
                        <br />
                        <span className="font-bold text-slate-800">{formatCompact(product.clickCount)}</span> clicks
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                            aria-label={`Edit ${product.name}`}
                            title="Edit product"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${product.name}`}
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className={`divide-y divide-slate-100 transition-opacity md:hidden ${isFetching ? 'opacity-60' : ''}`}>
              {products.map((product) => (
                <li key={product.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <img src={product.image} alt="" width="80" height="60" loading="lazy" className="h-[60px] w-20 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900">{product.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.category?.name} · {formatDate(product.createdAt)}
                      </p>
                      <p className="mt-1.5 text-base font-extrabold text-slate-900">{formatCurrency(product.price)}</p>
                    </div>
                    {product.featured && <span className="chip shrink-0 bg-accent-100 text-[10px] text-amber-800">Featured</span>}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <StoreLinkPill available={Boolean(product.makroUrl)} store="makro" />
                    <StoreLinkPill available={Boolean(product.leroyMerlinUrl)} store="leroy" />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      <span className="font-bold text-slate-800">{formatCompact(product.viewCount)}</span> views ·{' '}
                      <span className="font-bold text-slate-800">{formatCompact(product.clickCount)}</span> clicks
                    </p>
                    <div className="flex items-center gap-1.5">
                      <Link to={`/admin/products/${product.id}/edit`} className="btn btn-secondary px-3 py-2 text-xs">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-100 px-4 py-5 sm:px-6">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={handlePageChange} />
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null);
        }}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        title="Delete this product?"
        message={
          deleteTarget
            ? `“${deleteTarget.name}” will be permanently removed, along with its gallery images and all recorded views and clicks. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete product"
        cancelLabel="Keep product"
        loading={deleteMutation.isPending}
        tone="danger"
      />
    </div>
  );
}
