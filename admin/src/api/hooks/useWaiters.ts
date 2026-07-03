import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Waiter } from '@/api/types';

export const waiterKeys = {
  all: ['waiters'] as const,
};

export function useWaiters() {
  return useQuery({
    queryKey: waiterKeys.all,
    queryFn: async () => {
      const { data } = await apiClient.get<Waiter[]>('/waiters');
      return data;
    },
  });
}

export interface WaiterPayload {
  name: string;
  phone: string;
  password: string;
  pin: string;
}

export function useCreateWaiter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: WaiterPayload) => {
      const { data } = await apiClient.post<Waiter>('/waiters', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: waiterKeys.all });
    },
  });
}

export function useBlockWaiter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.patch<Waiter>(`/waiters/${id}/block`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: waiterKeys.all });
    },
  });
}

export function useUnblockWaiter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.patch<Waiter>(`/waiters/${id}/unblock`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: waiterKeys.all });
    },
  });
}

export function useResetWaiterPin() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<{ pin: string }>(`/waiters/${id}/reset-pin`);
      return data;
    },
  });
}
