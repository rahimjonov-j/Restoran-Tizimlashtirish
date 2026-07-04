import { useEffect } from 'react';

/** Keeps the screen awake while an order-detail screen is open. No-ops where unsupported. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    async function acquire() {
      try {
        sentinel = await navigator.wakeLock.request('screen');
      } catch {
        // Ignored: e.g. tab not visible, or unsupported — non-critical UX enhancement.
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible' && !cancelled) void acquire();
    }

    void acquire();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void sentinel?.release();
    };
  }, [active]);
}
