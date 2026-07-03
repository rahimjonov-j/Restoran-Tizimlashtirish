import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Hall } from '@/api/types';

export const hallKeys = {
  all: ['halls'] as const,
};

export function useHalls() {
  return useQuery({
    queryKey: hallKeys.all,
    queryFn: async () => {
      const { data } = await apiClient.get<Hall[]>('/halls');
      return data;
    },
  });
}

export function useCreateHall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string }) => {
      const { data } = await apiClient.post<Hall>('/halls', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hallKeys.all });
    },
  });
}

export function useUpdateHall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await apiClient.patch<Hall>(`/halls/${id}`, { name });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hallKeys.all });
    },
  });
}

export function useDeleteHall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<Hall>(`/halls/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hallKeys.all });
    },
  });
}
