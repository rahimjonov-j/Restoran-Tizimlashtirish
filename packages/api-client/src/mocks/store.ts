import type { Order } from '../types';
import { restaurants, halls, menuCategories, menuItems, waiters } from './fixtures';
import { tables as tableSeeds, type TableSeed } from './fixtures/tables';
import { orders as orderSeeds } from './fixtures/orders';
import { IdempotencyMap } from '../utils/idempotency';

/**
 * Mutable in-memory "database" for the mock backend. Resets on full page reload —
 * that's expected for a demo/mock layer, not a bug.
 */
export const db = {
  restaurants,
  halls,
  menuCategories,
  menuItems,
  waiters,
  tables: tableSeeds.map((t): TableSeed => ({ ...t })),
  orders: orderSeeds.map((o): Order => ({ ...o, items: o.items.map((i) => ({ ...i })) })),
};

/** Failed-PIN lockout state, per device (waiter isn't known until the PIN matches). */
export const loginAttempts = new Map<string, { count: number; lockedUntil: number | null }>();

export const createOrderIdempotency = new IdempotencyMap<Order>();
export const addItemsIdempotency = new IdempotencyMap<Order>();
export const requestBillIdempotency = new IdempotencyMap<Order>();

let orderSeq = db.orders.length + 1;
let itemSeq = 1000;
export function nextOrderId(): string {
  return `order-${orderSeq++}`;
}
export function nextItemId(): string {
  return `oi-gen-${itemSeq++}`;
}
