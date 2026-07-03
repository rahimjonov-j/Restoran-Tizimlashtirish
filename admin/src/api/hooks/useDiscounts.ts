import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Discount, DiscountTarget, DiscountType } from '@/api/types';

export const discountKeys = {
  all: ['discounts'] as const,
};

export function useDiscounts() {
  return useQuery({
    queryKey: discountKeys.all,
    queryFn: async () => {
      const { data } = await apiClient.get<Discount[]>('/discounts');
      return data;
    },
  });
}

export interface DiscountPayload {
  type: DiscountType;
  value: number;
  target: DiscountTarget;
  menuItemId?: string;
  validFrom: string;
  validTo: string;
  isActive?: boolean;
}

export function useCreateDiscount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DiscountPayload) => {
      const { data } = await apiClient.post<Discount>('/discounts', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: discountKeys.all });
    },
  });
}

export function useUpdateDiscount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<DiscountPayload> & { id: string }) => {
      const { data } = await apiClient.patch<Discount>(`/discounts/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: discountKeys.all });
    },
  });
}

export function useDeleteDiscount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<Discount>(`/discounts/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: discountKeys.all });
    },
  });
}
