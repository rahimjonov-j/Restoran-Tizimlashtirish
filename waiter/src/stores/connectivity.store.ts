import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ConnectivityState {
  isBrowserOnline: boolean;
  /** Dev-only toggle (Settings screen) to simulate being offline without touching devtools. */
  devOfflineSimulation: boolean;
  isSyncing: boolean;
  setBrowserOnline: (value: boolean) => void;
  setDevOfflineSimulation: (value: boolean) => void;
  setSyncing: (value: boolean) => void;
}

export const useConnectivityStore = create<ConnectivityState>()(
  persist(
    (set) => ({
      isBrowserOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      devOfflineSimulation: false,
      isSyncing: false,
      setBrowserOnline: (isBrowserOnline) => set({ isBrowserOnline }),
      setDevOfflineSimulation: (devOfflineSimulation) => set({ devOfflineSimulation }),
      setSyncing: (isSyncing) => set({ isSyncing }),
    }),
    {
      name: 'waiter-connectivity-storage',
      partialize: (state) => ({ devOfflineSimulation: state.devOfflineSimulation }),
    },
  ),
);

/** Effective connectivity used by the outbox processor and the top indicator bar. */
export function isEffectivelyOnline(): boolean {
  const state = useConnectivityStore.getState();
  return state.isBrowserOnline && !state.devOfflineSimulation;
}

export function initConnectivityListeners(): void {
  window.addEventListener('online', () => useConnectivityStore.getState().setBrowserOnline(true));
  window.addEventListener('offline', () => useConnectivityStore.getState().setBrowserOnline(false));
}
