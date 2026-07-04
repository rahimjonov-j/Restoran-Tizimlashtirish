import { db } from './db';

/**
 * Structurally matches @tanstack/query-persist-client-core's AsyncStorage<string> —
 * defined locally rather than imported since that package is only a transitive
 * dependency (via query-async-storage-persister), not a direct one.
 */
interface AsyncStorageLike {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<unknown>;
  removeItem: (key: string) => Promise<void>;
}

/** Backs TanStack Query's persisted cache with the same Dexie instance as the offline outbox. */
export const dexieAsyncStorage: AsyncStorageLike = {
  getItem: async (key) => (await db.queryCache.get(key))?.value ?? null,
  setItem: async (key, value) => {
    await db.queryCache.put({ key, value, updatedAt: Date.now() });
  },
  removeItem: async (key) => {
    await db.queryCache.delete(key);
  },
};
