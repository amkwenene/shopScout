import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Eye, Layers, MousePointerClick, TrendingUp } from 'lucide-react';
import { useClicksReport, useViewsReport } from '../../api/queries';
import { STORE_LABELS } from '../../lib/constants';
import { cn, formatNumber, formatShortDate } from '../../lib/utils';
import Seo from '../../components/ui/Seo';
import DashboardCards from '../../components/admin/DashboardCards';
import ErrorState from '../../components/ui/ErrorState';
import { CardsSkeleton, Skeleton, TableSkeleton } from '../../components/ui/Skeletons';

const RANGE_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 365, label: '12 months' },
];

function ReportEmpty({ message }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <BarChart3 className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="max-w-xs text-sm leading-6 text-slate-500">{message}</p>
    </div>
  );
}

function RankBadge({ rank }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold',
        rank === 1 ? 'bg-accent-400 text-brand-950' : rank === 2 ? 'bg-brand-100 text-brand-800' : rank === 3 ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-500',
      )}
    >
      {rank}
    </span>
  );
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);
  const clicksQuery = useClicksReport(days);
  const viewsQuery = useViewsReport(days);

  const clicks = clicksQuery.data;
  const views = viewsQuery.data;
  const loading = clicksQuery.isLoading || viewsQuery.isLoading;
  const fetching = clicksQuery.isFetching || viewsQuery.isFetching;
  const isError = clicksQuery.isError || viewsQuery.isError;
  const error = clicksQuery.error || viewsQuery.error;
  const retry = () => {
    if (clicksQuery.isError) clicksQuery.refetch();
    if (viewsQuery.isError) viewsQuery.refetch();
  };

  const mergedCategories = useMemo(() => {
    const map = new Map();
    for (const row of clicks?.topCategories || []) {
      map.set(row.category.id, { category: row.category, clicks: row.clicks, views: 0 });
    }
    for (const row of views?.topCategories || []) {
      const current = map.get(row.category.id) || { category: row.category, clicks: 0, views: 0 };
      current.views = row.views;
      map.set(row.category.id, current);
    }
    return [...map.values()].sort((a, b) => b.clicks - a.clicks || b.views - a.views).slice(0, 8);
  }, [clicks, views]);

  const chartData = useMemo(() => {
    if (!clicks || !views) return [];
    const viewsByDate = new Map(views.daily.map((day) => [day.date, day.count]));
    return clicks.daily.slice(-14).map((day) => ({ date: day.date, clicks: day.count, views: viewsByDate.get(day.date) || 0 }));
  }, [clicks, views]);

  const totalClicks = clicks?.total ?? 0;
  const totalViews = views?.total ?? 0;
  const topCategory = mergedCategories[0];
  const clickRate = totalViews > 0 ? `${((totalClicks / totalViews) * 100).toFixed(1)}%` : '0%';

  const byStore = clicks?.byStore || [
    { storeName: 'MAKRO', count: 0 },
    { storeName: 'LEROY_MERLIN', count: 0 },
  ];
  const makroCount = byStore.find((item) => item.storeName === 'MAKRO')?.count || 0;
  const leroyCount = byStore.find((item) => item.storeName === 'LEROY_MERLIN')?.count || 0;
  const storeTotal = makroCount + leroyCount;
  const makroPct = storeTotal > 0 ? Math.round((makroCount / storeTotal) * 100) : 0;
  const leroyPct = storeTotal > 0 ? 100 - makroPct : 0;

  const maxChartValue = Math.max(1, ...chartData.map((day) => Math.max(day.clicks, day.views)));
  const barHeight = (value) => `${Math.max(2, Math.round((value / maxChartValue) * 100))}%`;
  const maxViews = Math.max(1, ...(views?.topProducts || []).map((row) => row.views));
  const maxCategoryClicks = Math.max(1, ...mergedCategories.map((row) => row.clicks));

  const cards = [
    {
      label: 'Total clicks',
      value: formatNumber(totalClicks),
      hint: `Makro & Leroy Merlin · last ${days} days`,
      icon: MousePointerClick,
      tone: 'makro',
    },
    {
      label: 'Product views',
      value: formatNumber(totalViews),
      hint: `Product detail page views · last ${days} days`,
      icon: Eye,
      tone: 'leroy',
    },
    {
      label: 'Clicks per view',
      value: clickRate,
      hint: 'How often a product view leads to a store click',
      icon: TrendingUp,
      tone: 'brand',
    },
    {
      label: 'Top category',
      value: topCategory ? topCategory.category.name : '—',
      hint: topCategory ? `${formatNumber(topCategory.clicks)} clicks · ${formatNumber(topCategory.views)} views` : 'No engagement in this period',
      icon: Layers,
      tone: 'amber',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <Seo title="Analytics reports" noindex />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Analytics</h1>
          <p className="mt-1.5 text-sm text-slate-500">See which products and categories shoppers are exploring and which store buttons they click.</p>
        </div>

        <div className="inline-flex w-full shrink-0 self-start rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:w-auto lg:self-auto" role="group" aria-label="Report date range">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setDays(option.value)}
              aria-pressed={days === option.value}
              className={cn(
                'flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition sm:flex-none sm:px-3.5',
                days === option.value ? 'bg-brand-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <ErrorState title="Analytics unavailable" message={error?.response?.data?.message || 'We could not load the analytics reports. Please try again.'} onRetry={retry} />
      ) : loading ? (
        <div className="space-y-6">
          <CardsSkeleton count={4} />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:col-span-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="mt-2 h-3 w-64" />
              <Skeleton className="mt-6 h-44 w-full" />
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
              <Skeleton className="h-5 w-36" />
              <div className="mt-6 space-y-5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-2.5 w-full rounded-full" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-2.5 w-full rounded-full" />
              </div>
            </div>
          </div>
          <TableSkeleton rows={5} columns={6} />
          <div className="grid gap-6 xl:grid-cols-2">
            <TableSkeleton rows={5} columns={4} />
            <TableSkeleton rows={5} columns={4} />
          </div>
        </div>
      ) : (
        <div className={cn('space-y-6 transition-opacity', fetching && 'opacity-70')} aria-busy={fetching}>
          <DashboardCards cards={cards} />

          {/* Trend chart + store split */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:col-span-2" aria-labelledby="trend-heading">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 id="trend-heading" className="text-base font-extrabold text-slate-900">
                    Daily engagement
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Store clicks and product views per day{chartData.length < (clicks?.daily?.length || 0) ? ` (last ${chartData.length} of ${clicks.daily.length} days)` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-makro" aria-hidden="true" />
                    Clicks
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-brand-600" aria-hidden="true" />
                    Product views
                  </span>
                </div>
              </div>

              {totalClicks + totalViews === 0 ? (
                <ReportEmpty message="No clicks or product views have been recorded in this period yet." />
              ) : (
                <div className="mt-6" role="img" aria-label={`Bar chart of daily clicks and product views over the last ${chartData.length} days`}>
                  <div className="flex h-44 items-end gap-1 border-b border-slate-200 pb-0 sm:gap-1.5">
                    {chartData.map((day) => (
                      <div
                        key={day.date}
                        className="group flex h-full flex-1 items-end justify-center gap-[3px]"
                        title={`${formatShortDate(day.date)}: ${day.clicks} clicks, ${day.views} views`}
                      >
                        <div className="w-1/3 max-w-[12px] rounded-t-sm bg-makro transition group-hover:bg-makro-dark" style={{ height: barHeight(day.clicks) }} />
                        <div className="w-1/3 max-w-[12px] rounded-t-sm bg-brand-600/85 transition group-hover:bg-brand-700" style={{ height: barHeight(day.views) }} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-1 sm:gap-1.5" aria-hidden="true">
                    {chartData.map((day, index) => (
                      <span key={day.date} className="flex-1 whitespace-nowrap text-center text-[10px] font-medium text-slate-400">
                        {index % 2 === 0 ? formatShortDate(day.date) : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6" aria-labelledby="store-clicks-heading">
              <h2 id="store-clicks-heading" className="text-base font-extrabold text-slate-900">
                Clicks by store
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">Which store button shoppers choose</p>

              {storeTotal === 0 ? (
                <ReportEmpty message="No store clicks have been recorded in this period yet." />
              ) : (
                <div className="mt-6 space-y-6">
                  {[
                    { key: 'MAKRO', label: STORE_LABELS.MAKRO, count: makroCount, pct: makroPct, color: 'bg-makro' },
                    { key: 'LEROY_MERLIN', label: STORE_LABELS.LEROY_MERLIN, count: leroyCount, pct: leroyPct, color: 'bg-leroy' },
                  ].map((store) => (
                    <div key={store.key}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="inline-flex items-center gap-2 font-bold text-slate-800">
                          <span className={cn('h-2.5 w-2.5 rounded-full', store.color)} aria-hidden="true" />
                          {store.label}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {formatNumber(store.count)} clicks · <span className="font-extrabold text-slate-900">{store.pct}%</span>
                        </span>
                      </div>
                      <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className={cn('h-full origin-left animate-bar-grow rounded-full', store.color)} style={{ width: `${store.pct}%` }} />
                      </div>
                    </div>
                  ))}

                  <div className="rounded-xl bg-slate-50 px-4 py-3.5 text-xs leading-5 text-slate-500">
                    <span className="font-bold text-slate-800">{formatNumber(storeTotal)}</span> total store clicks in the last {days} days out of{' '}
                    <span className="font-bold text-slate-800">{formatNumber(totalViews)}</span> product views.
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Most clicked products */}
          <section className="rounded-2xl border border-slate-200/80 bg-white shadow-card" aria-labelledby="top-clicked-heading">
            <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 id="top-clicked-heading" className="text-base font-extrabold text-slate-900">
                  Most clicked products
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">Ranked by “View on Makro” and “View on Leroy Merlin” clicks</p>
              </div>
              <span className="chip self-start bg-slate-100 text-slate-600 sm:self-auto">Last {days} days</span>
            </div>

            {!clicks?.topProducts?.length ? (
              <ReportEmpty message="No store clicks have been recorded in this period yet. Try a longer date range." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th scope="col" className="px-6 py-3">#</th>
                      <th scope="col" className="px-3 py-3">Product</th>
                      <th scope="col" className="px-3 py-3">Category</th>
                      <th scope="col" className="px-3 py-3 text-right">Makro</th>
                      <th scope="col" className="px-3 py-3 text-right">Leroy Merlin</th>
                      <th scope="col" className="px-6 py-3 text-right">Total clicks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clicks.topProducts.map((row, index) => (
                      <tr key={row.product.id} className="transition hover:bg-slate-50/70">
                        <td className="px-6 py-3.5">
                          <RankBadge rank={index + 1} />
                        </td>
                        <td className="px-3 py-3.5">
                          <Link to={`/product/${row.product.slug}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                            <img src={row.product.image} alt="" width="52" height="39" loading="lazy" className="h-10 w-[52px] shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover" />
                            <span className="max-w-[15rem] truncate font-bold text-slate-900 transition hover:text-brand-700">{row.product.name}</span>
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5">
                          <span className="chip bg-brand-50 text-brand-800">{row.product.category.name}</span>
                        </td>
                        <td className="px-3 py-3.5 text-right font-bold text-slate-700">{formatNumber(row.makroClicks)}</td>
                        <td className="px-3 py-3.5 text-right font-bold text-slate-700">{formatNumber(row.leroyMerlinClicks)}</td>
                        <td className="px-6 py-3.5 text-right">
                          <span className="chip bg-makro-light text-makro-dark">{formatNumber(row.clicks)} clicks</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Most viewed + categories */}
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-card" aria-labelledby="top-viewed-heading">
              <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                <h2 id="top-viewed-heading" className="text-base font-extrabold text-slate-900">
                  Most viewed products
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">Product detail pages opened by shoppers</p>
              </div>

              {!views?.topProducts?.length ? (
                <ReportEmpty message="No product views have been recorded in this period yet. Try a longer date range." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[360px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th scope="col" className="px-5 py-3 sm:px-6">#</th>
                        <th scope="col" className="px-3 py-3">Product</th>
                        <th scope="col" className="px-5 py-3 text-right sm:px-6">Views</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {views.topProducts.map((row, index) => (
                        <tr key={row.product.id} className="transition hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 sm:px-6">
                            <RankBadge rank={index + 1} />
                          </td>
                          <td className="px-3 py-3.5">
                            <Link to={`/product/${row.product.slug}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                              <img src={row.product.image} alt="" width="48" height="36" loading="lazy" className="h-9 w-12 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover" />
                              <span className="min-w-0">
                                <span className="block max-w-[12rem] truncate font-bold text-slate-900 transition hover:text-brand-700">{row.product.name}</span>
                                <span className="mt-0.5 block text-xs text-slate-500">{row.product.category.name}</span>
                              </span>
                            </Link>
                          </td>
                          <td className="px-5 py-3.5 text-right sm:px-6">
                            <p className="text-sm font-extrabold text-slate-900">{formatNumber(row.views)}</p>
                            <div className="ml-auto mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full origin-left animate-bar-grow rounded-full bg-leroy" style={{ width: `${Math.max(5, Math.round((row.views / maxViews) * 100))}%` }} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-card" aria-labelledby="top-categories-heading">
              <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                <h2 id="top-categories-heading" className="text-base font-extrabold text-slate-900">
                  Top categories
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">Categories ranked by clicks, with product views alongside</p>
              </div>

              {mergedCategories.length === 0 ? (
                <ReportEmpty message="No category engagement has been recorded in this period yet. Try a longer date range." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[460px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th scope="col" className="px-5 py-3 sm:px-6">#</th>
                        <th scope="col" className="px-3 py-3">Category</th>
                        <th scope="col" className="px-3 py-3 text-right">Clicks</th>
                        <th scope="col" className="px-5 py-3 text-right sm:px-6">Views</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {mergedCategories.map((row, index) => (
                        <tr key={row.category.id} className="transition hover:bg-slate-50/70">
                          <td className="px-5 py-4 sm:px-6">
                            <RankBadge rank={index + 1} />
                          </td>
                          <td className="px-3 py-4">
                            <Link to={`/products?category=${row.category.slug}`} target="_blank" rel="noopener noreferrer" className="font-bold text-slate-900 transition hover:text-brand-700">
                              {row.category.name}
                            </Link>
                            <div className="mt-2 h-1.5 w-full max-w-[11rem] overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full origin-left animate-bar-grow rounded-full bg-makro" style={{ width: `${Math.max(4, Math.round((row.clicks / maxCategoryClicks) * 100))}%` }} />
                            </div>
                          </td>
                          <td className="px-3 py-4 text-right font-extrabold text-slate-900">{formatNumber(row.clicks)}</td>
                          <td className="px-5 py-4 text-right font-bold text-slate-600 sm:px-6">{formatNumber(row.views)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
