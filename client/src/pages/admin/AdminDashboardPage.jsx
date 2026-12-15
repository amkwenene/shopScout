import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BarChart3, Eye, Globe, MousePointerClick, Package, Pencil, PlusCircle, Tags, TrendingUp } from 'lucide-react';
import { useAnalyticsSummary } from '../../api/queries';
import { formatCompact, formatCurrency, formatDate, formatNumber } from '../../lib/utils';
import Seo from '../../components/ui/Seo';
import DashboardCards from '../../components/admin/DashboardCards';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { Skeleton, TableSkeleton } from '../../components/ui/Skeletons';

const QUICK_ACTIONS = [
  { to: '/admin/products/new', label: 'Add a new product', text: 'Create a listing with images and store links', icon: PlusCircle },
  { to: '/admin/analytics', label: 'Open analytics', text: 'See clicks, views and top categories', icon: BarChart3 },
  { to: '/admin/categories', label: 'Manage categories', text: 'Add a category to organise products', icon: Tags },
  { to: '/', label: 'View public website', text: 'See the storefront as shoppers do', icon: Globe },
];

export default function AdminDashboardPage() {
  const { data: summary, isLoading, isError, error, refetch } = useAnalyticsSummary();

  if (isError) {
    return (
      <>
        <Seo title="Admin dashboard" noindex />
        <ErrorState title="Dashboard unavailable" message={error?.response?.data?.message || 'We could not load the dashboard data.'} onRetry={refetch} />
      </>
    );
  }

  const cards = summary
    ? [
        { label: 'Total products', value: formatNumber(summary.totalProducts), hint: 'Live in the public catalogue', icon: Package, tone: 'brand' },
        { label: 'Categories', value: formatNumber(summary.totalCategories), hint: 'Product groups on the site', icon: Tags, tone: 'violet' },
        { label: 'Total clicks', value: formatCompact(summary.totalClicks), hint: 'All-time partner store clicks', icon: MousePointerClick, tone: 'makro' },
        { label: 'Product views', value: formatCompact(summary.totalViews), hint: 'All-time product page views', icon: Eye, tone: 'leroy' },
      ]
    : [];

  const clickStore = summary?.clicksByStore || [];
  const makroCount = clickStore.find((item) => item.storeName === 'MAKRO')?.count || 0;
  const leroyCount = clickStore.find((item) => item.storeName === 'LEROY_MERLIN')?.count || 0;
  const storeTotal = makroCount + leroyCount;
  const makroPct = storeTotal > 0 ? Math.round((makroCount / storeTotal) * 100) : 0;
  const leroyPct = storeTotal > 0 ? 100 - makroPct : 0;

  return (
    <div className="mx-auto max-w-7xl">
      <Seo title="Admin dashboard" noindex />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Dashboard</h1>
          <p className="mt-1.5 text-sm text-slate-500">An overview of your catalogue and how shoppers are engaging with it.</p>
        </div>
        <Link to="/admin/products/new" className="btn btn-primary shrink-0 self-start py-2.5 text-sm sm:self-auto">
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add product
        </Link>
      </div>

      <DashboardCards cards={cards} loading={isLoading} />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Latest products */}
          <section className="rounded-2xl border border-slate-200/80 bg-white shadow-card" aria-labelledby="latest-products-heading">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 id="latest-products-heading" className="text-base font-extrabold text-slate-900">
                  Latest products
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">The five most recently added listings</p>
              </div>
              <Link to="/admin/products" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-900">
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {isLoading ? (
              <div className="p-5">
                <TableSkeleton rows={5} columns={4} />
              </div>
            ) : summary.latestProducts.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={Package}
                  title="No products yet"
                  description="Add your first product to start building your catalogue."
                  action={
                    <Link to="/admin/products/new" className="btn btn-primary">
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      Add product
                    </Link>
                  }
                  className="border-0 bg-slate-50/60"
                />
              </div>
            ) : (
              <>
              <ul className="divide-y divide-slate-100 md:hidden">
                {summary.latestProducts.map((product) => (
                  <li key={product.id} className="flex items-center gap-3 px-4 py-3.5">
                    <img src={product.image} alt="" width="64" height="48" loading="lazy" className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">{product.name}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {product.category?.name || 'Uncategorised'} · {formatCurrency(product.price)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700">{formatCompact(product.viewCount)}</span> views ·{' '}
                        <span className="font-bold text-slate-700">{formatCompact(product.clickCount)}</span> clicks
                        {product.featured && <span className="ml-1.5 font-bold text-amber-700">· Featured</span>}
                      </p>
                    </div>
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-brand-50 hover:text-brand-700"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th scope="col" className="px-5 py-3 sm:px-6">Product</th>
                      <th scope="col" className="px-3 py-3">Price</th>
                      <th scope="col" className="px-3 py-3">Engagement</th>
                      <th scope="col" className="px-3 py-3">Status</th>
                      <th scope="col" className="px-5 py-3 text-right sm:px-6">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.latestProducts.map((product) => (
                      <tr key={product.id} className="transition hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 sm:px-6">
                          <div className="flex items-center gap-3">
                            <img src={product.image} alt="" width="56" height="42" className="h-11 w-14 shrink-0 rounded-lg bg-slate-100 object-cover" loading="lazy" />
                            <div className="min-w-0">
                              <p className="max-w-[13rem] truncate font-bold text-slate-900">{product.name}</p>
                              <p className="mt-0.5 text-xs text-slate-500">{product.category?.name || 'Uncategorised'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 font-bold text-slate-800">{formatCurrency(product.price)}</td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-500">
                          <span className="font-bold text-slate-700">{formatCompact(product.viewCount)}</span> views ·{' '}
                          <span className="font-bold text-slate-700">{formatCompact(product.clickCount)}</span> clicks
                        </td>
                        <td className="px-3 py-3.5">
                          <span className={product.featured ? 'chip bg-accent-100 text-amber-800' : 'chip bg-slate-100 text-slate-600'}>
                            {product.featured ? 'Featured' : 'Standard'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right sm:px-6">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-brand-50 hover:text-brand-700"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </section>

          {/* Top viewed products */}
          <section className="rounded-2xl border border-slate-200/80 bg-white shadow-card" aria-labelledby="top-viewed-heading">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 id="top-viewed-heading" className="text-base font-extrabold text-slate-900">
                  Most viewed products
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">All-time product detail page views</p>
              </div>
              <Link to="/admin/analytics" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-900">
                Full report
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3 p-5 sm:p-6">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-xl" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : summary.topViewedProducts.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500 sm:px-6">No product views have been recorded yet.</p>
            ) : (
              <ol className="divide-y divide-slate-100">
                {summary.topViewedProducts.map(({ product, views }, index) => (
                  <li key={product.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-600">{index + 1}</span>
                    <img src={product.image} alt="" width="44" height="33" className="h-9 w-12 shrink-0 rounded-lg bg-slate-100 object-cover" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/admin/products/${product.id}/edit`} className="block truncate text-sm font-bold text-slate-800 transition hover:text-brand-700">
                        {product.name}
                      </Link>
                      <p className="text-xs text-slate-500">{product.category?.name}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-emerald-700">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatNumber(views)} views
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          {/* Quick actions */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6" aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className="text-base font-extrabold text-slate-900">
              Quick actions
            </h2>
            <div className="mt-4 space-y-1.5">
              {QUICK_ACTIONS.map(({ to, label, text, icon: Icon }) => (
                <Link key={to} to={to} className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-brand-50/70">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-800 group-hover:text-brand-900">{label}</span>
                    <span className="block truncate text-xs text-slate-500">{text}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand-600" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>

          {/* Store click split */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6" aria-labelledby="store-split-heading">
            <h2 id="store-split-heading" className="text-base font-extrabold text-slate-900">
              Clicks by store
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">All-time partner store clicks</p>

            {isLoading ? (
              <div className="mt-5 space-y-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-2.5 w-full rounded-full" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-2.5 w-full rounded-full" />
              </div>
            ) : storeTotal === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-500">No store clicks have been recorded yet.</p>
            ) : (
              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 font-bold text-slate-800">
                      <span className="h-2.5 w-2.5 rounded-full bg-makro" aria-hidden="true" />
                      Makro
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {formatNumber(makroCount)} · <span className="font-extrabold text-slate-800">{makroPct}%</span>
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full origin-left animate-bar-grow rounded-full bg-makro" style={{ width: `${makroPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 font-bold text-slate-800">
                      <span className="h-2.5 w-2.5 rounded-full bg-leroy" aria-hidden="true" />
                      Leroy Merlin
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {formatNumber(leroyCount)} · <span className="font-extrabold text-slate-800">{leroyPct}%</span>
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full origin-left animate-bar-grow rounded-full bg-leroy" style={{ width: `${leroyPct}%` }} />
                  </div>
                </div>
                <p className="rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-500">
                  Total of <span className="font-bold text-slate-700">{formatNumber(storeTotal)}</span> store clicks recorded.
                </p>
              </div>
            )}
          </section>

          {summary?.latestProducts?.[0] && (
            <p className="px-1 text-xs text-slate-400">Newest listing added {formatDate(summary.latestProducts[0].createdAt)}</p>
          )}
        </div>
      </div>
    </div>
  );
}
