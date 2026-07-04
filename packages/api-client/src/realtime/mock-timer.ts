import { db } from '../mocks/store';
import type { OrderUpdateEvent, MenuAvailabilityEvent, Unsubscribe, RealtimeClient } from './types';

const orderTiming = new Map<string, { orderId: string; toPreparingAt: number; toReadyAt: number }>();
const orderSubscribers = new Set<(e: OrderUpdateEvent) => void>();
const menuSubscribers = new Set<(e: MenuAvailabilityEvent) => void>();

let orderTickHandle: ReturnType<typeof setInterval> | null = null;
let menuTickHandle: ReturnType<typeof setInterval> | null = null;

/** Called by resolvers.ts whenever new order items are created, to schedule their live simulation. */
export function registerItemsForSimulation(orderId: string, itemIds: string[]): void {
  const now = Date.now();
  for (const itemId of itemIds) {
    orderTiming.set(itemId, {
      orderId,
      toPreparingAt: now + (3 + Math.random() * 5) * 1000, // feels responsive: 3-8s
      toReadyAt: now + (20 + Math.random() * 40) * 1000, // spec: 20-60s total
    });
  }
  ensureOrderTicking();
}

function ensureOrderTicking(): void {
  if (orderTickHandle) return;
  orderTickHandle = setInterval(() => {
    const now = Date.now();
    for (const [itemId, timing] of orderTiming) {
      const order = db.orders.find((o) => o.id === timing.orderId);
      const item = order?.items.find((i) => i.id === itemId);
      if (!item) {
        orderTiming.delete(itemId);
        continue;
      }
      if (item.status === 'SENT' && now >= timing.toPreparingAt) {
        item.status = 'PREPARING';
        notifyOrderSubscribers({ orderId: timing.orderId, itemId, itemStatus: 'PREPARING' });
      } else if (item.status === 'PREPARING' && now >= timing.toReadyAt) {
        item.status = 'READY';
        notifyOrderSubscribers({ orderId: timing.orderId, itemId, itemStatus: 'READY' });
        orderTiming.delete(itemId);
      }
    }
  }, 1500);
}

function notifyOrderSubscribers(event: OrderUpdateEvent): void {
  for (const cb of orderSubscribers) cb(event);
}

function ensureMenuTicking(): void {
  if (menuTickHandle) return;
  menuTickHandle = setInterval(() => {
    if (db.menuItems.length === 0) return;
    const item = db.menuItems[Math.floor(Math.random() * db.menuItems.length)];
    item.isAvailable = !item.isAvailable;
    for (const cb of menuSubscribers) cb({ menuItemId: item.id, isAvailable: item.isAvailable });
  }, 60_000 + Math.random() * 30_000);
}

export const mockRealtimeClient: RealtimeClient = {
  subscribeToOrderUpdates(cb): Unsubscribe {
    orderSubscribers.add(cb);
    ensureOrderTicking();
    return () => {
      orderSubscribers.delete(cb);
      if (orderSubscribers.size === 0 && orderTickHandle) {
        clearInterval(orderTickHandle);
        orderTickHandle = null;
      }
    };
  },
  subscribeToMenuAvailability(cb): Unsubscribe {
    menuSubscribers.add(cb);
    ensureMenuTicking();
    return () => {
      menuSubscribers.delete(cb);
      if (menuSubscribers.size === 0 && menuTickHandle) {
        clearInterval(menuTickHandle);
        menuTickHandle = null;
      }
    };
  },
};
