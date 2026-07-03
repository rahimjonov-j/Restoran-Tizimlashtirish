import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Station } from '@/api/types';

export const stationKeys = {
  all: ['stations'] as const,
};

export function useStations() {
  return useQuery({
    queryKey: stationKeys.all,
    queryFn: async () => {
      const { data } = await apiClient.get<Station[]>('/stations');
      return data;
    },
  });
}

export interface StationPayload {
  name: string;
  printerIp?: string;
  printerPort?: number;
  isActive?: boolean;
}

export function useCreateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: StationPayload) => {
      const { data } = await apiClient.post<Station>('/stations', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stationKeys.all });
    },
  });
}

export function useUpdateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<StationPayload> & { id: string }) => {
      const { data } = await apiClient.patch<Station>(`/stations/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stationKeys.all });
    },
  });
}

export function useDeleteStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<Station>(`/stations/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stationKeys.all });
    },
  });
}
