import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { dexieAsyncStorage } from './db/query-persister';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryPersister = createAsyncStoragePersister({ storage: dexieAsyncStorage });

/** Realtime-driven queries (order status polling) shouldn't be written to IndexedDB — only durable list data should. */
export function shouldPersistQuery(queryKey: readonly unknown[]): boolean {
  const [scope] = queryKey;
  return scope === 'tables' || scope === 'menu' || scope === 'myOrders';
}
