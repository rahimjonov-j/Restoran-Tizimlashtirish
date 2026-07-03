import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type {
  CreateAdminPayload,
  CreateAdminResponse,
  CreateRestaurantPayload,
  Restaurant,
  RestaurantDetail,
  RestaurantListItem,
  UpdateRestaurantPayload,
} from '@/api/types';

export const restaurantKeys = {
  all: ['restaurants'] as const,
  lists: () => [...restaurantKeys.all, 'list'] as const,
  detail: (id: string) => [...restaurantKeys.all, 'detail', id] as const,
};

export function useRestaurants() {
  return useQuery({
    queryKey: restaurantKeys.lists(),
    queryFn: async () => {
      const { data } = await apiClient.get<RestaurantListItem[]>('/superadmin/restaurants');
      return data;
    },
  });
}

export function useRestaurant(id: string | undefined) {
  return useQuery({
    queryKey: restaurantKeys.detail(id ?? ''),
    queryFn: async () => {
      const { data } = await apiClient.get<RestaurantDetail>(`/superadmin/restaurants/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateRestaurant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateRestaurantPayload) => {
      const { data } = await apiClient.post<Restaurant>('/superadmin/restaurants', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
    },
  });
}

export function useUpdateRestaurant(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateRestaurantPayload) => {
      const { data } = await apiClient.patch<Restaurant>(`/superadmin/restaurants/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.detail(id) });
    },
  });
}

export function useBlockRestaurant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.patch<Restaurant>(`/superadmin/restaurants/${id}/block`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.detail(id) });
    },
  });
}

export function useUnblockRestaurant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.patch<Restaurant>(`/superadmin/restaurants/${id}/unblock`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.detail(id) });
    },
  });
}

export function useChangeTariff(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tariff: string) => {
      const { data } = await apiClient.patch<Restaurant>(`/superadmin/restaurants/${id}/tariff`, { tariff });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.detail(id) });
    },
  });
}

export function useCreateAdmin(restaurantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateAdminPayload) => {
      const { data } = await apiClient.post<CreateAdminResponse>(
        `/superadmin/restaurants/${restaurantId}/admins`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.detail(restaurantId) });
    },
  });
}
