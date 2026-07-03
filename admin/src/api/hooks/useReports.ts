import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { ReportsSummary, RevenuePoint, TopItem, WaiterReportItem } from '@/api/types';

export interface DateRangeParams {
  from?: string;
  to?: string;
}

export const reportKeys = {
  summary: ['reports', 'summary'] as const,
  revenue: (params: DateRangeParams) => ['reports', 'revenue', params] as const,
  topItems: (params: DateRangeParams & { limit?: number; order?: 'top' | 'bottom' }) =>
    ['reports', 'top-items', params] as const,
  waiters: (params: DateRangeParams) => ['reports', 'waiters', params] as const,
};

export function useReportsSummary() {
  return useQuery({
    queryKey: reportKeys.summary,
    queryFn: async () => {
      const { data } = await apiClient.get<ReportsSummary>('/reports/summary');
      return data;
    },
  });
}

export function useReportsRevenue(params: DateRangeParams = {}) {
  return useQuery({
    queryKey: reportKeys.revenue(params),
    queryFn: async () => {
      const { data } = await apiClient.get<RevenuePoint[]>('/reports/revenue', { params });
      return data;
    },
  });
}

export function useReportsTopItems(params: DateRangeParams & { limit?: number; order?: 'top' | 'bottom' } = {}) {
  return useQuery({
    queryKey: reportKeys.topItems(params),
    queryFn: async () => {
      const { data } = await apiClient.get<TopItem[]>('/reports/top-items', { params });
      return data;
    },
  });
}

export function useReportsWaiters(params: DateRangeParams = {}) {
  return useQuery({
    queryKey: reportKeys.waiters(params),
    queryFn: async () => {
      const { data } = await apiClient.get<WaiterReportItem[]>('/reports/waiters', { params });
      return data;
    },
  });
}
