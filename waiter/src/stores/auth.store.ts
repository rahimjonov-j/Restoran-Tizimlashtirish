import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LoginPinResult } from '@restaurant-system/api-client';

interface RestaurantSelection {
  id: string;
  name: string;
}

interface WaiterSession {
  id: string;
  name: string;
  avatarLetter: string;
}

interface AuthState {
  restaurant: RestaurantSelection | null;
  waiter: WaiterSession | null;
  token: string | null;
  setSession: (result: LoginPinResult) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      restaurant: null,
      waiter: null,
      token: null,
      setSession: (result) =>
        set({
          token: result.token,
          waiter: result.waiter,
          restaurant: result.restaurant,
        }),
      logout: () => set({ restaurant: null, waiter: null, token: null }),
    }),
    { name: 'waiter-auth-storage' },
  ),
);

export function getAuthToken(): string | null {
  return useAuthStore.getState().token;
}
