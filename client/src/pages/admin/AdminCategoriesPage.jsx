import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, ExternalLink, Layers, Loader2, Plus, Tags } from 'lucide-react';
import { categoriesApi } from '../../api/services';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { useCategories } from '../../api/queries';
import { useToast } from '../../context/ToastContext';
import { CATEGORY_ICON_OPTIONS } from '../../lib/constants';
import { formatDate } from '../../lib/utils';
import Seo from '../../components/ui/Seo';
import CategoryIcon from '../../components/ui/CategoryIcon';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { Skeleton } from '../../components/ui/Skeletons';

const INITIAL_FORM = { name: '', icon: 'grid' };

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading, isError, error, refetch } = useCategories();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const queryClient = useQueryClient();
  const toast = useToast();

  const mutation = useMutation({
    mutationFn: (payload) => categoriesApi.create(payload),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success(`“${category.name}” is now available when adding products.`, { title: 'Category created' });
      setForm(INITIAL_FORM);
      setErrors({});
      setFormError('');
    },
    onError: (createError) => {
      setErrors(getFieldErrors(createError));
      setFormError(getErrorMessage(createError, 'We could not create this category. Please try again.'));
    },
  });

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const name = form.name.trim();
    if (name.length < 2) {
      setErrors({ name: 'Category name must be at least 2 characters.' });
      return;
    }
    if (name.length > 80) {
      setErrors({ name: 'Category name must be at most 80 characters.' });
      return;
    }
    setErrors({});
    setFormError('');
    mutation.mutate({ name, icon: form.icon });
  };

  return (
    <div className="mx-auto max-w-7xl">
      <Seo title="Manage categories" noindex />

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Categories</h1>
        <p className="mt-1.5 text-sm text-slate-500">Organise products into categories and choose the icon shown on the storefront.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        {/* Add category form */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24" aria-labelledby="add-category-heading">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Tags className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="add-category-heading" className="text-base font-extrabold text-slate-900">
                Add category
              </h2>
              <p className="text-xs text-slate-500">A URL slug is generated automatically.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {formError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700" role="alert">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label htmlFor="category-name" className="label">
                Category name <span className="text-red-500">*</span>
              </label>
              <input
                id="category-name"
                type="text"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                maxLength={80}
                placeholder="e.g. Outdoor Living"
                className={`input ${errors.name ? 'input-error' : ''}`}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'category-name-error' : undefined}
              />
              {errors.name && (
                <p id="category-name-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="category-icon" className="label">
                Icon
              </label>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-brand-700 text-white shadow-sm">
                  <CategoryIcon name={form.icon} className="h-5 w-5" />
                </span>
                <select id="category-icon" value={form.icon} onChange={(event) => updateField('icon', event.target.value)} className="input">
                  {CATEGORY_ICON_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">Shown on category cards, menus and product chips.</p>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
              {mutation.isPending ? 'Creating category…' : 'Create category'}
            </button>

            <p className="text-xs leading-5 text-slate-400">New categories become available in the product form immediately. Existing categories cannot be renamed or deleted from the dashboard.</p>
          </form>
        </section>

        {/* Category list */}
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-card" aria-labelledby="category-list-heading">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 id="category-list-heading" className="text-base font-extrabold text-slate-900">
                All categories
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{isLoading ? 'Loading…' : `${categories.length} ${categories.length === 1 ? 'category' : 'categories'} in the catalogue`}</p>
            </div>
            <Link to="/admin/products/new" className="hidden text-xs font-bold text-brand-700 transition hover:text-brand-900 sm:inline-flex">
              Add a product →
            </Link>
          </div>

          {isLoading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                  <Skeleton className="h-11 w-11 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="p-5 sm:p-6">
              <ErrorState message={error?.response?.data?.message || 'We could not load categories.'} onRetry={refetch} />
            </div>
          ) : categories.length === 0 ? (
            <div className="p-5 sm:p-6">
              <EmptyState
                icon={Layers}
                title="No categories yet"
                description="Create your first category using the form, then start adding products to it."
                className="border-0 bg-slate-50/60"
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th scope="col" className="px-6 py-3">Category</th>
                      <th scope="col" className="px-3 py-3">Slug</th>
                      <th scope="col" className="px-3 py-3">Products</th>
                      <th scope="col" className="px-3 py-3">Created</th>
                      <th scope="col" className="px-6 py-3 text-right">Public page</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categories.map((category) => (
                      <tr key={category.id} className="transition hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                              <CategoryIcon name={category.icon} className="h-[18px] w-[18px]" />
                            </span>
                            <span className="font-bold text-slate-900">{category.name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-4">
                          <code className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">/{category.slug}</code>
                        </td>
                        <td className="px-3 py-4">
                          <span className="chip bg-slate-100 text-slate-700">{category.productCount} products</span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500">{formatDate(category.createdAt)}</td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            to={`/products?category=${category.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                            aria-label={`View ${category.name} on the public site (opens in a new tab)`}
                            title="View on public site"
                          >
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile list */}
              <ul className="divide-y divide-slate-100 sm:hidden">
                {categories.map((category) => (
                  <li key={category.id} className="flex items-center gap-3 p-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <CategoryIcon name={category.icon} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-slate-900">{category.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        /{category.slug} · {category.productCount} products
                      </p>
                    </div>
                    <Link
                      to={`/products?category=${category.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-brand-50 hover:text-brand-700"
                      aria-label={`View ${category.name} on the public site (opens in a new tab)`}
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
