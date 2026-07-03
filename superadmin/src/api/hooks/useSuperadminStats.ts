import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { RestaurantStats, SuperadminStats } from '@/api/types';

export const statsKeys = {
  global: ['stats', 'global'] as const,
  restaurant: (id: string) => ['stats', 'restaurant', id] as const,
};

export function useSuperadminStats() {
  return useQuery({
    queryKey: statsKeys.global,
    queryFn: async () => {
      const { data } = await apiClient.get<SuperadminStats>('/superadmin/stats');
      return data;
    },
  });
}

export function useRestaurantStats(id: string | undefined) {
  return useQuery({
    queryKey: statsKeys.restaurant(id ?? ''),
    queryFn: async () => {
      const { data } = await apiClient.get<RestaurantStats>(`/superadmin/restaurants/${id}/stats`);
      return data;
    },
    enabled: !!id,
  });
}
