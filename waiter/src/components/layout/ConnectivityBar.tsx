import { useEffect, useState } from 'react';
import { useConnectivityStore } from '@/stores/connectivity.store';
import { getOutboxPendingCount } from '@/lib/db/outbox';

/** Thin status line at the very top of the app shell: green (online), red (offline), amber (syncing). */
export function ConnectivityBar() {
  const isBrowserOnline = useConnectivityStore((s) => s.isBrowserOnline);
  const devOfflineSimulation = useConnectivityStore((s) => s.devOfflineSimulation);
  const isSyncing = useConnectivityStore((s) => s.isSyncing);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const tick = () => void getOutboxPendingCount().then(setPendingCount);
    tick();
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, []);

  const isOnline = isBrowserOnline && !devOfflineSimulation;
  const color = !isOnline ? 'bg-red-500' : isSyncing || pendingCount > 0 ? 'bg-amber-400' : 'bg-brand';

  return <div className={`h-[3px] w-full transition-colors duration-300 ${color}`} aria-hidden />;
}
