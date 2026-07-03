import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { MenuItem } from '@/api/types';

export const menuKeys = {
  all: ['menu'] as const,
};

export function useMenuItems() {
  return useQuery({
    queryKey: menuKeys.all,
    queryFn: async () => {
      const { data } = await apiClient.get<MenuItem[]>('/menu');
      return data;
    },
  });
}

export interface MenuItemPayload {
  name: string;
  price: number;
  categoryId: string;
  stationId: string;
  imageUrl?: string;
  isAvailable?: boolean;
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: MenuItemPayload) => {
      const { data } = await apiClient.post<MenuItem>('/menu', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menuKeys.all });
    },
  });
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<MenuItemPayload> & { id: string }) => {
      const { data } = await apiClient.patch<MenuItem>(`/menu/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menuKeys.all });
    },
  });
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<MenuItem>(`/menu/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menuKeys.all });
    },
  });
}

interface ToggleAvailabilityVars {
  id: string;
  isAvailable: boolean;
}

/**
 * Stop-list toggle. Must be a true optimistic update: flips the cached list
 * immediately via onMutate, rolls back on error.
 */
export function useToggleMenuAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isAvailable }: ToggleAvailabilityVars) => {
      const { data } = await apiClient.patch<MenuItem>(`/menu/${id}/availability`, { isAvailable });
      return data;
    },
    onMutate: async ({ id, isAvailable }: ToggleAvailabilityVars) => {
      await queryClient.cancelQueries({ queryKey: menuKeys.all });
      const previous = queryClient.getQueryData<MenuItem[]>(menuKeys.all);
      queryClient.setQueryData<MenuItem[]>(menuKeys.all, (old) =>
        old?.map((item) => (item.id === id ? { ...item, isAvailable } : item)),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(menuKeys.all, context.previous);
      }
      toast.error("Sotuvda holatini o'zgartirib bo'lmadi");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: menuKeys.all });
    },
  });
}
