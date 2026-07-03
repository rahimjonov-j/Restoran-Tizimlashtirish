// Demo-mode API client: routes requests to in-memory mock data instead of a
// real backend. Swap this file's contents back to a real axios client once
// the backend is ready to be wired up — see README.md "Demo rejim".
import { AxiosError } from 'axios';
import { buildMonitoring, DEMO_SUPERADMIN, monthKey, restaurants, toListItem, uid } from '@/mocks/db';
import type {
  CreateAdminPayload,
  CreateAdminResponse,
  CreateRestaurantPayload,
  Restaurant,
  RestaurantDetail,
  RestaurantListItem,
  RestaurantStats,
  SuperadminStats,
  UpdateRestaurantPayload,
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

function findRestaurantOr404(id: string) {
  const r = restaurants.find((x) => x.id === id);
  if (!r) fail(404, 'Restoran topilmadi');
  return r;
}

function toRestaurantRow(r: (typeof restaurants)[number]): Restaurant {
  return { id: r.id, name: r.name, address: r.address, phone: r.phone, status: r.status, tariff: r.tariff, createdAt: r.createdAt };
}

async function request<T>(method: string, url: string, body: unknown, config?: Config): Promise<{ data: T }> {
  await delay();
  const path = url.split('?')[0];
  const seg = path.split('/').filter(Boolean);
  void config;

  if (method === 'POST' && path === '/auth/login') {
    const b = body as { phone: string; password: string };
    if (b.phone !== DEMO_SUPERADMIN.phone || b.password !== DEMO_SUPERADMIN.password) {
      fail(401, "Telefon raqami yoki parol noto'g'ri");
    }
    return {
      data: {
        accessToken: 'demo-access-token',
        refreshToken: 'demo-refresh-token',
        phase: 'SCOPED',
        user: { id: DEMO_SUPERADMIN.id, name: DEMO_SUPERADMIN.name, phone: DEMO_SUPERADMIN.phone, role: 'SUPERADMIN' },
      } as T,
    };
  }

  if (method === 'GET' && path === '/superadmin/restaurants') {
    const list: RestaurantListItem[] = restaurants.map(toListItem);
    return { data: list as T };
  }

  if (method === 'POST' && path === '/superadmin/restaurants') {
    const b = body as CreateRestaurantPayload;
    const created = {
      id: uid('r'),
      name: b.name,
      address: b.address,
      phone: b.phone,
      status: 'ACTIVE' as const,
      tariff: b.tariff ?? 'basic',
      createdAt: new Date().toISOString(),
      orderCount: 0,
      admins: [],
    };
    restaurants.push(created);
    return { data: toRestaurantRow(created) as T };
  }

  if (method === 'GET' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 4 && seg[3] === 'stats') {
    const r = findRestaurantOr404(seg[2]);
    const revenueTrend = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      const base = 400000 + ((i * 37 + r.orderCount) % 900000);
      return { date: d.toISOString().slice(0, 10), revenue: base };
    });
    const totalRevenue = revenueTrend.reduce((s, p) => s + p.revenue, 0);
    const totalOrders = r.orderCount;
    const stats: RestaurantStats = {
      revenueTrend,
      totalOrders,
      totalRevenue,
      avgCheck: totalOrders ? Math.round(totalRevenue / totalOrders) : 0,
      waiterCount: 2 + (r.orderCount % 4),
      adminCount: r.admins.length,
    };
    return { data: stats as T };
  }

  if (method === 'GET' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 3) {
    const r = findRestaurantOr404(seg[2]);
    const detail: RestaurantDetail = {
      id: r.id,
      name: r.name,
      address: r.address,
      phone: r.phone,
      status: r.status,
      tariff: r.tariff,
      createdAt: r.createdAt,
      admins: r.admins,
    };
    return { data: detail as T };
  }

  if (method === 'PATCH' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 4 && seg[3] === 'block') {
    const r = findRestaurantOr404(seg[2]);
    r.status = 'BLOCKED';
    return { data: toRestaurantRow(r) as T };
  }
  if (method === 'PATCH' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 4 && seg[3] === 'unblock') {
    const r = findRestaurantOr404(seg[2]);
    r.status = 'ACTIVE';
    return { data: toRestaurantRow(r) as T };
  }
  if (method === 'PATCH' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 4 && seg[3] === 'tariff') {
    const r = findRestaurantOr404(seg[2]);
    const b = body as { tariff: string };
    r.tariff = b.tariff;
    return { data: toRestaurantRow(r) as T };
  }
  if (method === 'PATCH' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 3) {
    const r = findRestaurantOr404(seg[2]);
    const b = body as UpdateRestaurantPayload;
    if (b.name !== undefined) r.name = b.name;
    if (b.address !== undefined) r.address = b.address;
    if (b.phone !== undefined) r.phone = b.phone;
    return { data: toRestaurantRow(r) as T };
  }

  if (method === 'POST' && seg[0] === 'superadmin' && seg[1] === 'restaurants' && seg.length === 4 && seg[3] === 'admins') {
    const r = findRestaurantOr404(seg[2]);
    const b = body as CreateAdminPayload;
    const allAdmins = restaurants.flatMap((x) => x.admins);
    if (allAdmins.some((a) => a.phone === b.phone) || b.phone === DEMO_SUPERADMIN.phone) {
      fail(409, 'Bu telefon raqami band');
    }
    const admin: RestaurantAdminWithBlock = { id: uid('admin'), name: b.name, phone: b.phone, isBlocked: false };
    r.admins.push(admin);
    const response: CreateAdminResponse = { id: admin.id, name: admin.name, phone: admin.phone, role: 'ADMIN', isBlocked: admin.isBlocked };
    return { data: response as T };
  }

  if (method === 'GET' && path === '/superadmin/stats') {
    const totalRestaurants = restaurants.length;
    const activeRestaurants = restaurants.filter((r) => r.status === 'ACTIVE').length;
    const blockedRestaurants = totalRestaurants - activeRestaurants;
    const perRestaurantComparison = restaurants.map((r) => ({
      restaurantId: r.id,
      name: r.name,
      revenue: r.orderCount * 42000,
      orderCount: r.orderCount,
    }));
    const totalRevenue = perRestaurantComparison.reduce((s, r) => s + r.revenue, 0);
    const totalOrders = perRestaurantComparison.reduce((s, r) => s + r.orderCount, 0);
    const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
      const idx = 5 - i;
      return { month: monthKey(idx), revenue: Math.round((totalRevenue / 6) * (0.7 + ((i * 13) % 7) / 10)) };
    });
    const stats: SuperadminStats = {
      totalRestaurants,
      activeRestaurants,
      blockedRestaurants,
      totalRevenue,
      totalOrders,
      monthlyRevenue,
      perRestaurantComparison,
    };
    return { data: stats as T };
  }

  if (method === 'GET' && path === '/superadmin/monitoring') {
    return { data: buildMonitoring() as T };
  }

  fail(404, `Mock route topilmadi: ${method} ${path}`);
}

interface RestaurantAdminWithBlock {
  id: string;
  name: string;
  phone: string;
  isBlocked: boolean;
}

export const apiClient = {
  get: <T>(url: string, config?: Config) => request<T>('GET', url, undefined, config),
  post: <T>(url: string, body?: unknown, config?: Config) => request<T>('POST', url, body, config),
  patch: <T>(url: string, body?: unknown, config?: Config) => request<T>('PATCH', url, body, config),
  put: <T>(url: string, body?: unknown, config?: Config) => request<T>('PUT', url, body, config),
  delete: <T>(url: string, config?: Config) => request<T>('DELETE', url, undefined, config),
};
