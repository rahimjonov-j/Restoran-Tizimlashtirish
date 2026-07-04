import type {
  LoginPinPayload,
  LoginPinResult,
  WaiterTable,
  Hall,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  CreateOrderPayload,
  AddOrderItemsPayload,
  RequestBillPayload,
} from '../types';
import { db, loginAttempts, createOrderIdempotency, addItemsIdempotency, requestBillIdempotency, nextOrderId, nextItemId } from './store';
import { registerItemsForSimulation } from '../realtime/mock-timer';
import { ApiError } from '../utils/api-error';

const LOCK_ATTEMPTS = 5;
const LOCK_DURATION_MS = 60_000;
/** Failed attempts are tracked per-device (the PIN pad itself), since the waiter isn't known until the PIN matches. */
const DEVICE_KEY = 'device';

export function resolveLoginPin(payload: LoginPinPayload): LoginPinResult {
  const attempt = loginAttempts.get(DEVICE_KEY) ?? { count: 0, lockedUntil: null };
  const now = Date.now();
  if (attempt.lockedUntil && now < attempt.lockedUntil) {
    const remainingSeconds = Math.ceil((attempt.lockedUntil - now) / 1000);
    throw new ApiError(423, `Juda ko'p urinish. ${remainingSeconds} soniyadan keyin qayta urining`, 'LOCKED', { remainingSeconds });
  }

  const waiter = db.waiters.find((w) => w.pin === payload.pin);
  if (!waiter) {
    const count = attempt.count + 1;
    if (count >= LOCK_ATTEMPTS) {
      loginAttempts.set(DEVICE_KEY, { count: 0, lockedUntil: now + LOCK_DURATION_MS });
      throw new ApiError(423, "Juda ko'p noto'g'ri urinish. 1 daqiqaga bloklandi", 'LOCKED', { remainingSeconds: LOCK_DURATION_MS / 1000 });
    }
    loginAttempts.set(DEVICE_KEY, { count, lockedUntil: null });
    throw new ApiError(401, "PIN noto'g'ri", 'INVALID_PIN', { attemptsLeft: LOCK_ATTEMPTS - count });
  }

  loginAttempts.delete(DEVICE_KEY);
  const restaurant = db.restaurants.find((r) => r.id === waiter.restaurantId)!;
  return {
    token: `mock-token.${waiter.id}.${now}`,
    waiter: { id: waiter.id, restaurantId: waiter.restaurantId, name: waiter.name, avatarLetter: waiter.avatarLetter },
    restaurant: { id: restaurant.id, name: restaurant.name },
  };
}

export interface GetTablesResult {
  halls: Hall[];
  tables: WaiterTable[];
}

export function resolveGetTables(restaurantId: string, waiterId: string): GetTablesResult {
  const halls = db.halls.filter((h) => h.restaurantId === restaurantId).sort((a, b) => a.sortOrder - b.sortOrder);
  const tables = db.tables
    .filter((t) => t.restaurantId === restaurantId)
    .map((t) => {
      const order = t.openOrderId ? db.orders.find((o) => o.id === t.openOrderId) : undefined;
      return {
        id: t.id,
        hallId: t.hallId,
        restaurantId: t.restaurantId,
        number: t.number,
        status: t.status,
        openOrderId: t.openOrderId,
        openOrderTotal: order ? order.total : null,
        isOwnOrder: order ? order.waiterId === waiterId : false,
      };
    });
  return { halls, tables };
}

export function resolveGetMenu(restaurantId: string): { categories: MenuCategory[]; items: MenuItem[] } {
  return {
    categories: db.menuCategories.filter((c) => c.restaurantId === restaurantId),
    items: db.menuItems.filter((i) => i.restaurantId === restaurantId),
  };
}

function buildItemsFromPayload(items: CreateOrderPayload['items']): OrderItem[] {
  const now = new Date().toISOString();
  return items.map((line) => {
    const menuItem = db.menuItems.find((m) => m.id === line.menuItemId);
    if (!menuItem) throw new ApiError(404, `Taom topilmadi: ${line.menuItemId}`, 'MENU_ITEM_NOT_FOUND');
    if (!menuItem.isAvailable) throw new ApiError(409, `${menuItem.name} hozircha tugagan`, 'ITEM_UNAVAILABLE');
    return {
      id: nextItemId(),
      menuItemId: menuItem.id,
      menuItemName: menuItem.name,
      unitPrice: menuItem.price,
      quantity: line.quantity,
      note: line.note,
      quickNotes: line.quickNotes,
      status: 'SENT',
      sentAt: now,
    };
  });
}

function orderTotal(items: OrderItem[]): number {
  return items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
}

export function resolveCreateOrder(payload: CreateOrderPayload, waiterId: string): Order {
  const existing = createOrderIdempotency.get(payload.uuid);
  if (existing) return existing;

  const waiter = db.waiters.find((w) => w.id === waiterId);
  if (!waiter) throw new ApiError(401, 'Afitsiant topilmadi', 'WAITER_NOT_FOUND');

  const table = db.tables.find((t) => t.id === payload.tableId);
  if (!table) throw new ApiError(404, 'Stol topilmadi', 'TABLE_NOT_FOUND');

  const items = buildItemsFromPayload(payload.items);
  const order: Order = {
    id: nextOrderId(),
    restaurantId: table.restaurantId,
    tableId: table.id,
    tableNumber: table.number,
    waiterId: waiter.id,
    waiterName: waiter.name,
    status: 'OPEN',
    items,
    total: orderTotal(items),
    createdAt: new Date().toISOString(),
  };

  db.orders.push(order);
  table.status = 'OCCUPIED';
  table.openOrderId = order.id;
  registerItemsForSimulation(order.id, items.map((i) => i.id));

  return createOrderIdempotency.remember(payload.uuid, order);
}

export function resolveAddOrderItems(orderId: string, payload: AddOrderItemsPayload): Order {
  const existing = addItemsIdempotency.get(payload.uuid);
  if (existing) return existing;

  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new ApiError(404, 'Buyurtma topilmadi', 'ORDER_NOT_FOUND');

  const newItems = buildItemsFromPayload(payload.items);
  order.items.push(...newItems);
  order.total = orderTotal(order.items);
  registerItemsForSimulation(order.id, newItems.map((i) => i.id));

  return addItemsIdempotency.remember(payload.uuid, order);
}

export function resolveRequestBill(orderId: string, payload: RequestBillPayload): Order {
  const existing = requestBillIdempotency.get(payload.uuid);
  if (existing) return existing;

  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new ApiError(404, 'Buyurtma topilmadi', 'ORDER_NOT_FOUND');

  order.status = 'BILL_REQUESTED';
  const table = db.tables.find((t) => t.id === order.tableId);
  if (table) table.status = 'BILL_REQUESTED';

  return requestBillIdempotency.remember(payload.uuid, order);
}

export function resolveGetOrder(orderId: string): Order {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new ApiError(404, 'Buyurtma topilmadi', 'ORDER_NOT_FOUND');
  return order;
}

export function resolveGetMyOrders(waiterId: string, date: string): Order[] {
  const isToday = date === 'today';
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  return db.orders
    .filter((o) => o.waiterId === waiterId)
    .filter((o) => !isToday || new Date(o.createdAt).getTime() >= startOfDay.getTime())
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
