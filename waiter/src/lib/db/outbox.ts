import {
  createOrder,
  addOrderItems,
  requestBill,
  normalizeApiError,
  type CreateOrderPayload,
  type AddOrderItemsPayload,
  type RequestBillPayload,
} from '@restaurant-system/api-client';
import { db, type OutboxRow } from './db';
import { isEffectivelyOnline, useConnectivityStore } from '@/stores/connectivity.store';
import { queryClient } from '../query-client';

export async function enqueueCreateOrder(payload: CreateOrderPayload): Promise<void> {
  await db.outbox.add({ uuid: payload.uuid, kind: 'CREATE_ORDER', payload, createdAt: Date.now(), status: 'pending', attempts: 0 });
  void processOutboxOnce();
}

export async function enqueueAddItems(orderId: string, payload: AddOrderItemsPayload): Promise<void> {
  await db.outbox.add({ uuid: payload.uuid, kind: 'ADD_ITEMS', payload, orderId, createdAt: Date.now(), status: 'pending', attempts: 0 });
  void processOutboxOnce();
}

export async function enqueueRequestBill(orderId: string, payload: RequestBillPayload): Promise<void> {
  await db.outbox.add({ uuid: payload.uuid, kind: 'REQUEST_BILL', payload, orderId, createdAt: Date.now(), status: 'pending', attempts: 0 });
  void processOutboxOnce();
}

/**
 * Table ids with a not-yet-confirmed CREATE_ORDER sitting in the outbox. The mock/real
 * backend doesn't know about these yet (that's the whole point of offline queueing), so
 * TablesScreen overlays a "Kutilmoqda" state on top of the server's response for these ids
 * instead of showing them as FREE until the row finally sends.
 */
export async function getPendingNewOrderTableIds(): Promise<Set<string>> {
  const rows = await db.outbox.where('status').anyOf(['pending', 'sending']).and((r) => r.kind === 'CREATE_ORDER').toArray();
  return new Set(rows.map((r) => (r.payload as CreateOrderPayload).tableId));
}

/** Any pending ADD_ITEMS/REQUEST_BILL rows targeting a given order — shown as "Kutilmoqda" on its detail screen. */
export async function hasPendingActionsForOrder(orderId: string): Promise<boolean> {
  const count = await db.outbox
    .where('status')
    .anyOf(['pending', 'sending'])
    .and((r) => r.orderId === orderId)
    .count();
  return count > 0;
}

export async function getOutboxPendingCount(): Promise<number> {
  return db.outbox.where('status').anyOf(['pending', 'sending']).count();
}

async function sendRow(row: OutboxRow): Promise<void> {
  switch (row.kind) {
    case 'CREATE_ORDER':
      await createOrder(row.payload as CreateOrderPayload);
      return;
    case 'ADD_ITEMS':
      await addOrderItems(row.orderId!, row.payload as AddOrderItemsPayload);
      return;
    case 'REQUEST_BILL':
      await requestBill(row.orderId!, row.payload as RequestBillPayload);
      return;
  }
}

function invalidateQueriesAfterSend(): void {
  void queryClient.invalidateQueries({ queryKey: ['tables'] });
  void queryClient.invalidateQueries({ queryKey: ['myOrders'] });
  void queryClient.invalidateQueries({ queryKey: ['order'] });
}

let isProcessing = false;

/**
 * Processes pending (and any crash-interrupted "sending") outbox rows in createdAt order,
 * one at a time. Stops the pass on the first network-shaped failure so ordering is preserved
 * and the row is retried later; a permanent (4xx, non-network) failure is marked 'failed' and
 * skipped so it doesn't block independent later actions.
 */
export async function processOutboxOnce(): Promise<void> {
  if (isProcessing) return;
  if (!isEffectivelyOnline()) return;

  isProcessing = true;
  useConnectivityStore.getState().setSyncing(true);
  try {
    const rows = await db.outbox.where('status').anyOf(['pending', 'sending']).sortBy('createdAt');
    for (const row of rows) {
      if (!isEffectivelyOnline()) break;
      await db.outbox.update(row.localId!, { status: 'sending' });
      try {
        await sendRow(row);
        await db.outbox.delete(row.localId!);
        invalidateQueriesAfterSend();
      } catch (error) {
        const normalized = normalizeApiError(error);
        const isRetryable = normalized.status === 0 || normalized.status >= 500;
        if (isRetryable) {
          await db.outbox.update(row.localId!, { status: 'pending', attempts: row.attempts + 1, lastError: normalized.message });
          break;
        }
        await db.outbox.update(row.localId!, { status: 'failed', attempts: row.attempts + 1, lastError: normalized.message });
      }
    }
  } finally {
    isProcessing = false;
    useConnectivityStore.getState().setSyncing(false);
  }
}

export function startOutboxProcessor(): void {
  void processOutboxOnce();
  window.addEventListener('online', () => void processOutboxOnce());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void processOutboxOnce();
  });
  setInterval(() => void processOutboxOnce(), 5000);
}
