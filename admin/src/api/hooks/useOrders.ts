import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { OrderDetail, OrderListResponse, OrderStatus } from '@/api/types';

export interface OrdersFilter {
  from?: string;
  to?: string;
  waiterId?: string;
  status?: OrderStatus;
  page?: number;
  pageSize?: number;
}

export const orderKeys = {
  all: ['orders'] as const,
  list: (filter: OrdersFilter) => ['orders', 'list', filter] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
};

export function useOrdersList(filter: OrdersFilter) {
  return useQuery({
    queryKey: orderKeys.list(filter),
    queryFn: async () => {
      const { data } = await apiClient.get<OrderListResponse>('/orders', { params: filter });
      return data;
    },
    placeholderData: (prev) => prev,
  });
}

export function useOrderDetail(id: string | undefined) {
  return useQuery({
    queryKey: orderKeys.detail(id ?? ''),
    queryFn: async () => {
      const { data } = await apiClient.get<OrderDetail>(`/orders/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export interface CreateOrderPayload {
  tableId: string;
  items: { menuItemId: string; qty: number; note?: string }[];
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateOrderPayload) => {
      const { data } = await apiClient.post<OrderDetail>('/orders', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
