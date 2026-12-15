import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { analyticsApi, categoriesApi, productsApi } from './services';

export const queryKeys = {
  categories: ['categories'],
  products: (params) => ['products', params],
  product: (idOrSlug) => ['product', idOrSlug],
  analyticsSummary: ['analytics', 'summary'],
  analyticsClicks: (days) => ['analytics', 'clicks', days],
  analyticsViews: (days) => ['analytics', 'views', days],
};

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => categoriesApi.list(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProducts(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => productsApi.list(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useProduct(idOrSlug) {
  return useQuery({
    queryKey: queryKeys.product(idOrSlug),
    queryFn: () => productsApi.get(idOrSlug),
    enabled: Boolean(idOrSlug),
    retry: (failureCount, error) => (error?.response?.status === 404 ? false : failureCount < 1),
  });
}

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: queryKeys.analyticsSummary,
    queryFn: () => analyticsApi.summary(),
  });
}

export function useClicksReport(days) {
  return useQuery({
    queryKey: queryKeys.analyticsClicks(days),
    queryFn: () => analyticsApi.clicks(days),
    placeholderData: keepPreviousData,
  });
}

export function useViewsReport(days) {
  return useQuery({
    queryKey: queryKeys.analyticsViews(days),
    queryFn: () => analyticsApi.views(days),
    placeholderData: keepPreviousData,
  });
}
