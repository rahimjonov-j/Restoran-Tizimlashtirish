import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { RestaurantHeartbeat } from '@/api/types';

export function useMonitoring() {
  return useQuery({
    queryKey: ['monitoring'] as const,
    queryFn: async () => {
      const { data } = await apiClient.get<RestaurantHeartbeat[]>('/superadmin/monitoring');
      return data;
    },
    // Randomized server-side each call — keep it lively but not hammering the API.
    refetchInterval: 30_000,
  });
}
