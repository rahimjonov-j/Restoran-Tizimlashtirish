import type { TableStatus } from '../../types';

/**
 * Raw seed shape — deliberately lighter than the public WaiterTable API type.
 * `openOrderTotal` and `isOwnOrder` are derived at request time in resolvers.ts
 * (they depend on the current order totals and on which waiter is asking).
 */
export interface TableSeed {
  id: string;
  hallId: string;
  restaurantId: string;
  number: number;
  status: TableStatus;
  openOrderId: string | null;
}

export const tables: TableSeed[] = [
  // hall-1 — rest-1
  { id: 't-1-1', hallId: 'hall-1', restaurantId: 'rest-1', number: 1, status: 'FREE', openOrderId: null },
  { id: 't-1-2', hallId: 'hall-1', restaurantId: 'rest-1', number: 2, status: 'OCCUPIED', openOrderId: 'order-1' },
  { id: 't-1-3', hallId: 'hall-1', restaurantId: 'rest-1', number: 3, status: 'FREE', openOrderId: null },
  { id: 't-1-4', hallId: 'hall-1', restaurantId: 'rest-1', number: 4, status: 'BILL_REQUESTED', openOrderId: 'order-2' },
  // hall-2 — rest-1 (VIP)
  { id: 't-2-1', hallId: 'hall-2', restaurantId: 'rest-1', number: 1, status: 'OCCUPIED', openOrderId: 'order-3' },
  { id: 't-2-2', hallId: 'hall-2', restaurantId: 'rest-1', number: 2, status: 'FREE', openOrderId: null },
  // hall-3 — rest-1 (tashqi)
  { id: 't-3-1', hallId: 'hall-3', restaurantId: 'rest-1', number: 1, status: 'FREE', openOrderId: null },
  { id: 't-3-2', hallId: 'hall-3', restaurantId: 'rest-1', number: 2, status: 'OCCUPIED', openOrderId: 'order-4' },
  // hall-4 — rest-2
  { id: 't-4-1', hallId: 'hall-4', restaurantId: 'rest-2', number: 1, status: 'FREE', openOrderId: null },
  { id: 't-4-2', hallId: 'hall-4', restaurantId: 'rest-2', number: 2, status: 'OCCUPIED', openOrderId: 'order-5' },
  { id: 't-4-3', hallId: 'hall-4', restaurantId: 'rest-2', number: 3, status: 'BILL_REQUESTED', openOrderId: 'order-6' },
  // hall-5 — rest-2 (tomorqa)
  { id: 't-5-1', hallId: 'hall-5', restaurantId: 'rest-2', number: 1, status: 'FREE', openOrderId: null },
];
