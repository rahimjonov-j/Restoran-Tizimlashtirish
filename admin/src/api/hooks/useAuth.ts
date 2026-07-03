import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore, type AuthUser, type RestaurantOption } from '@/stores/auth.store';

interface LoginPayload {
  phone: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  phase: 'PRE_SELECT' | 'SCOPED';
  user: AuthUser;
}

export function useLogin() {
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const { data } = await apiClient.post<LoginResponse>('/auth/login', payload);
      return data;
    },
  });
}

export function useMyRestaurants(enabled: boolean) {
  return useQuery({
    queryKey: ['auth', 'my-restaurants'],
    queryFn: async () => {
      const { data } = await apiClient.get<RestaurantOption[]>('/auth/my-restaurants');
      return data;
    },
    enabled,
  });
}

interface SelectRestaurantResponse {
  accessToken: string;
  refreshToken: string;
  phase: 'SCOPED';
  restaurant: { id: string; name: string };
}

export function useSelectRestaurant() {
  return useMutation({
    mutationFn: async (restaurantId: string) => {
      const { data } = await apiClient.post<SelectRestaurantResponse>('/auth/select-restaurant', { restaurantId });
      return data;
    },
  });
}

export function useMe(enabled: boolean) {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { data } = await apiClient.get<AuthUser>('/auth/me');
      return data;
    },
    enabled,
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  return () => logout();
}
