// Demo-mode API client: routes requests to in-memory mock data instead of a
// real backend. Swap this file's contents back to a real axios client once
// the backend is ready to be wired up — see README.md "Demo rejim".
import { AxiosError } from 'axios';
import {
  categories,
  DEMO_ADMIN,
  DEMO_RESTAURANT,
  discounts,
  expenses,
  halls,
  localDateKey,
  menuItems,
  orders,
  printJobs,
  stations,
  tables,
  uid,
  waiters,
} from '@/mocks/db';
import type {
  Category,
  Discount,
  Expense,
  Hall,
  MenuItem,
  OrderDetail,
  OrderListItem,
  PrintJob,
  ReportsSummary,
  RestaurantTable,
  RevenuePoint,
  Station,
  TopItem,
  Waiter,
  WaiterReportItem,
} from '@/api/types';

function fail(status: number, message: string): never {
  throw new AxiosError(message, String(status), undefined, undefined, {
    status,
    statusText: message,
    data: { statusCode: status, message, error: message },
    headers: {},
    config: {} as never,
  });
}

function delay(ms = 250) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface Config {
  params?: unknown;
}

// ---------- report helpers ----------
function todayBounds() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

function defaultLast30() {
  const now = new Date();
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
  return { from, to };
}

function parseRange(params?: Record<string, unknown>) {
  const { from: defFrom, to: defTo } = defaultLast30();
  const from = params?.from ? new Date(String(params.from)) : defFrom;
  const to = params?.to ? new Date(String(params.to)) : defTo;
  return { from, to };
}

function closedOrdersInRange(from: Date, to: Date) {
  return orders.filter((o) => {
    if (o.status !== 'CLOSED') return false;
    const created = new Date(o.createdAt);
    return created >= from && created <= to;
  });
}

// ---------- route handlers ----------
function handleLogin(body: { phone: string; password: string }) {
  if (body.phone !== DEMO_ADMIN.phone || body.password !== DEMO_ADMIN.password) {
    fail(401, "Telefon raqami yoki parol noto'g'ri");
  }
  return {
    accessToken: 'demo-access-token',
    refreshToken: 'demo-refresh-token',
    phase: 'PRE_SELECT' as const,
    user: { id: DEMO_ADMIN.id, name: DEMO_ADMIN.name, phone: DEMO_ADMIN.phone, role: DEMO_ADMIN.role },
  };
}

function handleMyRestaurants() {
  return [
    {
      id: DEMO_RESTAURANT.id,
      name: DEMO_RESTAURANT.name,
      address: DEMO_RESTAURANT.address,
      status: DEMO_RESTAURANT.status,
      tariff: DEMO_RESTAURANT.tariff,
    },
  ];
}

function handleSelectRestaurant(body: { restaurantId: string }) {
  if (body.restaurantId !== DEMO_RESTAURANT.id) fail(403, 'Restoranga ruxsat yoq');
  return {
    accessToken: 'demo-access-token',
    refreshToken: 'demo-refresh-token',
    phase: 'SCOPED' as const,
    restaurant: { id: DEMO_RESTAURANT.id, name: DEMO_RESTAURANT.name },
  };
}

function findOr404<T extends { id: string }>(list: T[], id: string): T {
  const item = list.find((x) => x.id === id);
  if (!item) fail(404, 'Topilmadi');
  return item;
}

// ---------- request dispatcher ----------
async function request<T>(method: string, url: string, body: unknown, config?: Config): Promise<{ data: T }> {
  await delay();
  const path = url.split('?')[0];
  const q = (config?.params ?? {}) as Record<string, unknown>;
  const seg = path.split('/').filter(Boolean);

  // /auth/*
  if (method === 'POST' && path === '/auth/login') return { data: handleLogin(body as never) as T };
  if (method === 'GET' && path === '/auth/my-restaurants') return { data: handleMyRestaurants() as T };
  if (method === 'POST' && path === '/auth/select-restaurant') return { data: handleSelectRestaurant(body as never) as T };
  if (method === 'GET' && path === '/auth/me') {
    return { data: { id: DEMO_ADMIN.id, name: DEMO_ADMIN.name, phone: DEMO_ADMIN.phone, role: DEMO_ADMIN.role } as T };
  }
  if (method === 'POST' && path === '/auth/refresh') {
    return { data: { accessToken: 'demo-access-token', refreshToken: 'demo-refresh-token', phase: 'SCOPED' } as T };
  }

  // /categories
  if (method === 'GET' && path === '/categories') {
    return { data: [...categories].sort((a, b) => a.sortOrder - b.sortOrder) as T };
  }
  if (method === 'POST' && path === '/categories') {
    const b = body as { name: string; sortOrder?: number };
    const item: Category = { id: uid('cat'), restaurantId: DEMO_RESTAURANT.id, name: b.name, sortOrder: b.sortOrder ?? 0 };
    categories.push(item);
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'categories' && seg.length === 2) {
    const item = findOr404(categories, seg[1]);
    if (method === 'PATCH') Object.assign(item, body);
    else categories.splice(categories.indexOf(item), 1);
    return { data: item as T };
  }

  // /stations
  if (method === 'GET' && path === '/stations') return { data: [...stations] as T };
  if (method === 'POST' && path === '/stations') {
    const b = body as { name: string; printerIp?: string; printerPort?: number; isActive?: boolean };
    const item: Station = {
      id: uid('st'),
      restaurantId: DEMO_RESTAURANT.id,
      name: b.name,
      printerIp: b.printerIp ?? null,
      printerPort: b.printerPort ?? null,
      isActive: b.isActive ?? true,
    };
    stations.push(item);
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'stations' && seg.length === 2) {
    const item = findOr404(stations, seg[1]);
    if (method === 'PATCH') Object.assign(item, body);
    else stations.splice(stations.indexOf(item), 1);
    return { data: item as T };
  }

  // /halls
  if (method === 'GET' && path === '/halls') return { data: [...halls] as T };
  if (method === 'POST' && path === '/halls') {
    const b = body as { name: string };
    const item: Hall = { id: uid('hall'), restaurantId: DEMO_RESTAURANT.id, name: b.name };
    halls.push(item);
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'halls' && seg.length === 2) {
    const item = findOr404(halls, seg[1]);
    if (method === 'PATCH') Object.assign(item, body);
    else halls.splice(halls.indexOf(item), 1);
    return { data: item as T };
  }

  // /menu
  if (method === 'GET' && path === '/menu') return { data: [...menuItems] as T };
  if (method === 'POST' && path === '/menu') {
    const b = body as { name: string; price: number; categoryId: string; stationId: string; imageUrl?: string; isAvailable?: boolean };
    const c = findOr404(categories, b.categoryId);
    const s = findOr404(stations, b.stationId);
    const item: MenuItem = {
      id: uid('mi'),
      restaurantId: DEMO_RESTAURANT.id,
      categoryId: c.id,
      stationId: s.id,
      name: b.name,
      price: b.price,
      imageUrl: b.imageUrl ?? null,
      isAvailable: b.isAvailable ?? true,
      category: { id: c.id, name: c.name },
      station: { id: s.id, name: s.name },
    };
    menuItems.push(item);
    return { data: item as T };
  }
  if (method === 'PATCH' && seg[0] === 'menu' && seg.length === 3 && seg[2] === 'availability') {
    const item = findOr404(menuItems, seg[1]);
    const b = body as { isAvailable: boolean };
    item.isAvailable = b.isAvailable;
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'menu' && seg.length === 2) {
    const item = findOr404(menuItems, seg[1]);
    if (method === 'PATCH') {
      const b = body as Partial<{ name: string; price: number; categoryId: string; stationId: string; imageUrl: string; isAvailable: boolean }>;
      if (b.categoryId) {
        const c = findOr404(categories, b.categoryId);
        item.categoryId = c.id;
        item.category = { id: c.id, name: c.name };
      }
      if (b.stationId) {
        const s = findOr404(stations, b.stationId);
        item.stationId = s.id;
        item.station = { id: s.id, name: s.name };
      }
      if (b.name !== undefined) item.name = b.name;
      if (b.price !== undefined) item.price = b.price;
      if (b.imageUrl !== undefined) item.imageUrl = b.imageUrl;
      if (b.isAvailable !== undefined) item.isAvailable = b.isAvailable;
    } else {
      menuItems.splice(menuItems.indexOf(item), 1);
    }
    return { data: item as T };
  }

  // /tables
  if (method === 'GET' && path === '/tables') return { data: [...tables] as T };
  if (method === 'POST' && path === '/tables') {
    const b = body as { hallId: string; number: number };
    const h = findOr404(halls, b.hallId);
    const item: RestaurantTable = {
      id: uid('t'),
      hallId: h.id,
      restaurantId: DEMO_RESTAURANT.id,
      number: b.number,
      status: 'FREE',
      hall: { id: h.id, name: h.name },
    };
    tables.push(item);
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'tables' && seg.length === 2) {
    const item = findOr404(tables, seg[1]);
    if (method === 'PATCH') {
      const b = body as Partial<{ number: number; status: RestaurantTable['status']; hallId: string }>;
      if (b.hallId) {
        const h = findOr404(halls, b.hallId);
        item.hallId = h.id;
        item.hall = { id: h.id, name: h.name };
      }
      if (b.number !== undefined) item.number = b.number;
      if (b.status !== undefined) item.status = b.status;
    } else {
      tables.splice(tables.indexOf(item), 1);
    }
    return { data: item as T };
  }

  // /waiters
  if (method === 'GET' && path === '/waiters') return { data: [...waiters] as T };
  if (method === 'POST' && path === '/waiters') {
    const b = body as { name: string; phone: string; password: string; pin: string };
    if (waiters.some((w) => w.phone === b.phone) || b.phone === DEMO_ADMIN.phone) {
      fail(409, 'Bu telefon raqami band');
    }
    const item: Waiter = { id: uid('w'), name: b.name, phone: b.phone, isBlocked: false };
    waiters.push(item);
    return { data: item as T };
  }
  if (method === 'PATCH' && seg[0] === 'waiters' && seg.length === 3 && (seg[2] === 'block' || seg[2] === 'unblock')) {
    const item = findOr404(waiters, seg[1]);
    item.isBlocked = seg[2] === 'block';
    return { data: item as T };
  }
  if (method === 'POST' && seg[0] === 'waiters' && seg.length === 3 && seg[2] === 'reset-pin') {
    findOr404(waiters, seg[1]);
    const pin = String(1000 + Math.floor(Math.random() * 9000));
    return { data: { pin } as T };
  }

  // /discounts
  if (method === 'GET' && path === '/discounts') return { data: [...discounts] as T };
  if (method === 'POST' && path === '/discounts') {
    const b = body as { type: Discount['type']; value: number; target: Discount['target']; menuItemId?: string; validFrom: string; validTo: string; isActive?: boolean };
    if (b.target === 'ITEM' && !b.menuItemId) fail(400, "menuItemId target=ITEM uchun majburiy");
    const item: Discount = {
      id: uid('disc'),
      restaurantId: DEMO_RESTAURANT.id,
      type: b.type,
      value: b.value,
      target: b.target,
      menuItemId: b.target === 'ORDER' ? null : b.menuItemId ?? null,
      validFrom: b.validFrom,
      validTo: b.validTo,
      isActive: b.isActive ?? true,
    };
    discounts.push(item);
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'discounts' && seg.length === 2) {
    const item = findOr404(discounts, seg[1]);
    if (method === 'PATCH') {
      const b = body as Partial<Discount>;
      Object.assign(item, b);
      if (item.target === 'ORDER') item.menuItemId = null;
    } else {
      discounts.splice(discounts.indexOf(item), 1);
    }
    return { data: item as T };
  }

  // /expenses
  if (method === 'GET' && path === '/expenses') {
    const from = q.from ? String(q.from) : undefined;
    const to = q.to ? String(q.to) : undefined;
    const list = expenses.filter((e) => (!from || e.date >= from) && (!to || e.date <= to));
    return { data: list as T };
  }
  if (method === 'POST' && path === '/expenses') {
    const b = body as { amount: number; category: string; note?: string; date: string };
    const item: Expense = { id: uid('exp'), restaurantId: DEMO_RESTAURANT.id, amount: b.amount, category: b.category, note: b.note ?? null, date: b.date };
    expenses.push(item);
    return { data: item as T };
  }
  if ((method === 'PATCH' || method === 'DELETE') && seg[0] === 'expenses' && seg.length === 2) {
    const item = findOr404(expenses, seg[1]);
    if (method === 'PATCH') Object.assign(item, body);
    else expenses.splice(expenses.indexOf(item), 1);
    return { data: item as T };
  }

  // /orders
  if (method === 'GET' && path === '/orders') {
    const from = q.from ? String(q.from) : undefined;
    const to = q.to ? String(q.to) : undefined;
    const waiterId = q.waiterId ? String(q.waiterId) : undefined;
    const status = q.status ? String(q.status) : undefined;
    const page = q.page ? Number(q.page) : 1;
    const pageSize = q.pageSize ? Number(q.pageSize) : 20;

    let list = [...orders];
    if (from) list = list.filter((o) => localDateKey(new Date(o.createdAt)) >= from);
    if (to) list = list.filter((o) => localDateKey(new Date(o.createdAt)) <= to);
    if (waiterId) list = list.filter((o) => o.waiterId === waiterId);
    if (status) list = list.filter((o) => o.status === status);

    const total = list.length;
    const start = (page - 1) * pageSize;
    const items: OrderListItem[] = list.slice(start, start + pageSize).map((o) => ({
      id: o.id,
      status: o.status,
      total: o.total,
      discountAmount: o.discountAmount,
      createdAt: o.createdAt,
      syncedAt: o.syncedAt,
      table: { id: o.table.id, number: o.table.number },
      waiter: o.waiter,
    }));
    return { data: { items, total } as T };
  }
  if (method === 'GET' && seg[0] === 'orders' && seg.length === 2) {
    const item = findOr404(orders, seg[1]);
    return { data: item as T };
  }
  if (method === 'POST' && path === '/orders') {
    const b = body as { tableId: string; items: { menuItemId: string; qty: number; note?: string }[] };
    const table = findOr404(tables, b.tableId);
    const waiter = waiters.find((w) => !w.isBlocked) ?? waiters[0];
    if (!b.items?.length) fail(400, 'Kamida bitta taom kerak');

    const orderId = uid('ord');
    const items = b.items.map((it) => {
      const menuItem = findOr404(menuItems, it.menuItemId);
      if (!menuItem.isAvailable) fail(400, `${menuItem.name} sotuvda yoq`);
      return {
        id: uid('oi'),
        orderId,
        restaurantId: DEMO_RESTAURANT.id,
        menuItemId: menuItem.id,
        stationId: menuItem.stationId,
        qty: it.qty,
        price: menuItem.price,
        note: it.note ?? null,
        status: 'PENDING' as const,
        menuItem: { id: menuItem.id, name: menuItem.name },
        station: { id: menuItem.stationId, name: menuItem.station.name },
      };
    });
    const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    const createdAt = new Date().toISOString();
    const stationIds = Array.from(new Set(items.map((it) => it.stationId)));
    const orderPrintJobs = stationIds.map((stId) => {
      const pjId = uid('pj');
      const job: PrintJob = {
        id: pjId,
        orderId,
        restaurantId: DEMO_RESTAURANT.id,
        stationId: stId,
        payload: {
          printJobId: pjId,
          restaurantId: DEMO_RESTAURANT.id,
          stationId: stId,
          orderId,
          tableNumber: table.number,
          waiterName: waiter.name,
          items: items.filter((it) => it.stationId === stId).map((it) => ({ name: it.menuItem.name, qty: it.qty, price: it.price, note: it.note })),
          createdAt,
        },
        status: 'PENDING',
        attempts: 0,
        createdAt,
      };
      printJobs.push(job);
      return { id: job.id, stationId: job.stationId, status: job.status, attempts: job.attempts, createdAt: job.createdAt };
    });

    table.status = 'OCCUPIED';
    const order: OrderDetail = {
      id: orderId,
      restaurantId: DEMO_RESTAURANT.id,
      tableId: table.id,
      waiterId: waiter.id,
      status: 'SENT',
      total,
      discountAmount: 0,
      createdAt,
      syncedAt: null,
      table: { id: table.id, number: table.number, hallId: table.hallId },
      waiter: { id: waiter.id, name: waiter.name },
      items,
      printJobs: orderPrintJobs,
    };
    orders.unshift(order);
    return { data: order as T };
  }

  // /print-jobs
  if (method === 'GET' && path === '/print-jobs') {
    const status = q.status ? String(q.status) : undefined;
    const list = status && ['PENDING', 'PRINTED', 'FAILED'].includes(status) ? printJobs.filter((p) => p.status === status) : printJobs;
    return { data: [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) as T };
  }
  if (method === 'POST' && seg[0] === 'print-jobs' && seg.length === 3 && seg[2] === 'retry') {
    const job = findOr404(printJobs, seg[1]);
    if (job.status !== 'FAILED') fail(400, "Faqat FAILED holatidagi jobni qayta urinish mumkin");
    job.status = 'PENDING';
    job.attempts += 1;
    const orderJob = orders.find((o) => o.id === job.orderId)?.printJobs.find((p) => p.id === job.id);
    if (orderJob) {
      orderJob.status = 'PENDING';
      orderJob.attempts = job.attempts;
    }
    return { data: job as T };
  }

  // /reports
  if (method === 'GET' && path === '/reports/summary') {
    const { start, end } = todayBounds();
    const todaysClosed = orders.filter((o) => o.status === 'CLOSED' && new Date(o.createdAt) >= start && new Date(o.createdAt) < end);
    const revenue = todaysClosed.reduce((s, o) => s + o.total, 0);
    const orderCount = todaysClosed.length;
    const todaysExpenses = expenses.filter((e) => e.date === localDateKey(start)).reduce((s, e) => s + e.amount, 0);
    const summary: ReportsSummary = {
      revenue,
      orderCount,
      avgCheck: orderCount ? Math.round(revenue / orderCount) : 0,
      expenses: todaysExpenses,
      netProfit: revenue - todaysExpenses,
    };
    return { data: summary as T };
  }
  if (method === 'GET' && path === '/reports/revenue') {
    const { from, to } = parseRange(q);
    const closed = closedOrdersInRange(from, to);
    const byDate = new Map<string, { revenue: number; orderCount: number }>();
    const cursor = new Date(from);
    while (cursor <= to) {
      byDate.set(localDateKey(cursor), { revenue: 0, orderCount: 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    for (const o of closed) {
      const key = localDateKey(new Date(o.createdAt));
      const entry = byDate.get(key) ?? { revenue: 0, orderCount: 0 };
      entry.revenue += o.total;
      entry.orderCount += 1;
      byDate.set(key, entry);
    }
    const points: RevenuePoint[] = Array.from(byDate.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([date, v]) => ({ date, revenue: v.revenue, orderCount: v.orderCount }));
    return { data: points as T };
  }
  if (method === 'GET' && path === '/reports/top-items') {
    const { from, to } = parseRange(q);
    const limit = q.limit ? Number(q.limit) : 10;
    const order = q.order === 'bottom' ? 'bottom' : 'top';
    const closed = closedOrdersInRange(from, to);
    const agg = new Map<string, TopItem>();
    for (const o of closed) {
      for (const it of o.items) {
        const entry = agg.get(it.menuItemId) ?? { menuItemId: it.menuItemId, name: it.menuItem.name, totalQty: 0, totalRevenue: 0 };
        entry.totalQty += it.qty;
        entry.totalRevenue += it.qty * it.price;
        agg.set(it.menuItemId, entry);
      }
    }
    let list = Array.from(agg.values()).sort((a, b) => b.totalQty - a.totalQty);
    if (order === 'bottom') list = list.reverse();
    return { data: list.slice(0, limit) as T };
  }
  if (method === 'GET' && path === '/reports/waiters') {
    const { from, to } = parseRange(q);
    const closed = closedOrdersInRange(from, to);
    const agg = new Map<string, WaiterReportItem>();
    for (const o of closed) {
      const entry = agg.get(o.waiterId) ?? { waiterId: o.waiterId, name: o.waiter.name, orderCount: 0, totalRevenue: 0, avgCheck: 0 };
      entry.orderCount += 1;
      entry.totalRevenue += o.total;
      agg.set(o.waiterId, entry);
    }
    const list = Array.from(agg.values())
      .map((e) => ({ ...e, avgCheck: e.orderCount ? Math.round(e.totalRevenue / e.orderCount) : 0 }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue);
    return { data: list as T };
  }

  fail(404, `Mock route topilmadi: ${method} ${path}`);
}

export const apiClient = {
  get: <T>(url: string, config?: Config) => request<T>('GET', url, undefined, config),
  post: <T>(url: string, body?: unknown, config?: Config) => request<T>('POST', url, body, config),
  patch: <T>(url: string, body?: unknown, config?: Config) => request<T>('PATCH', url, body, config),
  put: <T>(url: string, body?: unknown, config?: Config) => request<T>('PUT', url, body, config),
  delete: <T>(url: string, config?: Config) => request<T>('DELETE', url, undefined, config),
};
