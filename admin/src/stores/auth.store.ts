import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: 'ADMIN' | 'WAITER';
}

export interface RestaurantOption {
  id: string;
  name: string;
  address: string;
  status: 'ACTIVE' | 'BLOCKED';
  tariff: string;
}

interface AuthState {
  phase: 'ANONYMOUS' | 'PRE_SELECT' | 'SCOPED';
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  restaurant: { id: string; name: string } | null;
  restaurantOptions: RestaurantOption[];
  setLoginResult: (result: {
    accessToken: string;
    refreshToken: string;
    phase: 'PRE_SELECT' | 'SCOPED';
    user: AuthUser;
  }) => void;
  setRestaurantOptions: (options: RestaurantOption[]) => void;
  setSelectRestaurantResult: (result: {
    accessToken: string;
    refreshToken: string;
    restaurant: { id: string; name: string };
  }) => void;
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      phase: 'ANONYMOUS',
      accessToken: null,
      refreshToken: null,
      user: null,
      restaurant: null,
      restaurantOptions: [],
      setLoginResult: ({ accessToken, refreshToken, phase, user }) =>
        set({ phase, accessToken, refreshToken, user, restaurant: null }),
      setRestaurantOptions: (restaurantOptions) => set({ restaurantOptions }),
      setSelectRestaurantResult: ({ accessToken, refreshToken, restaurant }) =>
        set({ phase: 'SCOPED', accessToken, refreshToken, restaurant }),
      setTokens: ({ accessToken, refreshToken }) => set({ accessToken, refreshToken }),
      logout: () =>
        set({
          phase: 'ANONYMOUS',
          accessToken: null,
          refreshToken: null,
          user: null,
          restaurant: null,
          restaurantOptions: [],
        }),
    }),
    { name: 'admin-auth-storage' },
  ),
);
