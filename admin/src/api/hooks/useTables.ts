import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { RestaurantTable, TableStatus } from '@/api/types';

export const tableKeys = {
  all: ['tables'] as const,
};

export function useTables() {
  return useQuery({
    queryKey: tableKeys.all,
    queryFn: async () => {
      const { data } = await apiClient.get<RestaurantTable[]>('/tables');
      return data;
    },
  });
}

export interface TablePayload {
  hallId: string;
  number: number;
}

export function useCreateTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: TablePayload) => {
      const { data } = await apiClient.post<RestaurantTable>('/tables', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tableKeys.all });
    },
  });
}

export function useUpdateTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: {
      id: string;
      number?: number;
      status?: TableStatus;
      hallId?: string;
    }) => {
      const { data } = await apiClient.patch<RestaurantTable>(`/tables/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tableKeys.all });
    },
  });
}

export function useDeleteTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<RestaurantTable>(`/tables/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tableKeys.all });
    },
  });
}
