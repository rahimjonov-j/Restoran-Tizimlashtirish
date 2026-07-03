import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: 'SUPERADMIN';
}

interface AuthState {
  phase: 'ANONYMOUS' | 'SCOPED';
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  setLoginResult: (result: { accessToken: string; refreshToken: string; user: AuthUser }) => void;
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
      setLoginResult: ({ accessToken, refreshToken, user }) =>
        set({ phase: 'SCOPED', accessToken, refreshToken, user }),
      setTokens: ({ accessToken, refreshToken }) => set({ accessToken, refreshToken }),
      logout: () => set({ phase: 'ANONYMOUS', accessToken: null, refreshToken: null, user: null }),
    }),
    { name: 'superadmin-auth-storage' },
  ),
);
