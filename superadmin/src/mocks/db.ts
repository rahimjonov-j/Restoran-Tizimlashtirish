// In-memory demo data store. Replaces the real backend while it's being built —
// see README.md "Demo rejim" section. Everything here resets on page reload.
import type { RestaurantAdmin, RestaurantHeartbeat, RestaurantListItem, RestaurantStatus } from '@/api/types';

export interface DemoUser {
  id: string;
  name: string;
  phone: string;
  password: string;
  role: 'SUPERADMIN';
}

export const DEMO_SUPERADMIN: DemoUser = {
  id: 'user-superadmin-1',
  name: 'Superadmin',
  phone: '+998901234567',
  password: 'demo1234',
  role: 'SUPERADMIN',
};

let uidCounter = 1;
export function uid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

interface DemoRestaurant {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: RestaurantStatus;
  tariff: string;
  createdAt: string;
  orderCount: number;
  admins: RestaurantAdmin[];
}

export const restaurants: DemoRestaurant[] = [
  {
    id: 'r1',
    name: 'Osiyo Taomlari',
    address: "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12",
    phone: '+998712345601',
    status: 'ACTIVE',
    tariff: 'standard',
    createdAt: isoDaysAgo(180),
    orderCount: 842,
    admins: [{ id: 'user-admin-1', name: 'Aziz Administrator', phone: '+998907654321', isBlocked: false }],
  },
  {
    id: 'r2',
    name: 'Chinor Milliy Taomlar',
    address: "Samarqand sh., Registon ko'chasi 5",
    phone: '+998662345602',
    status: 'ACTIVE',
    tariff: 'premium',
    createdAt: isoDaysAgo(340),
    orderCount: 1560,
    admins: [{ id: 'user-admin-2', name: 'Nodira Egamova', phone: '+998911112222', isBlocked: false }],
  },
  {
    id: 'r3',
    name: 'Riviera Cafe',
    address: "Buxoro sh., Mustaqillik ko'chasi 21",
    phone: '+998652345603',
    status: 'ACTIVE',
    tariff: 'basic',
    createdAt: isoDaysAgo(95),
    orderCount: 214,
    admins: [{ id: 'user-admin-3', name: 'Jasur Toshmatov', phone: '+998933334444', isBlocked: false }],
  },
  {
    id: 'r4',
    name: 'Fargona Osh Markazi',
    address: "Farg'ona sh., Al-Farg'oniy ko'chasi 8",
    phone: '+998732345604',
    status: 'BLOCKED',
    tariff: 'standard',
    createdAt: isoDaysAgo(410),
    orderCount: 980,
    admins: [{ id: 'user-admin-4', name: "G'ulom Ne'matov", phone: '+998955556666', isBlocked: false }],
  },
  {
    id: 'r5',
    name: 'Andijon Milliy Taom',
    address: "Andijon sh., Bobur shox ko'chasi 3",
    phone: '+998742345605',
    status: 'ACTIVE',
    tariff: 'basic',
    createdAt: isoDaysAgo(30),
    orderCount: 47,
    admins: [{ id: 'user-admin-5', name: 'Malika Yoqubova', phone: '+998977778888', isBlocked: false }],
  },
];

export function toListItem(r: DemoRestaurant): RestaurantListItem {
  return {
    id: r.id,
    name: r.name,
    address: r.address,
    phone: r.phone,
    status: r.status,
    tariff: r.tariff,
    createdAt: r.createdAt,
    orderCount: r.orderCount,
  };
}

export function monthKey(monthsAgo: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function buildMonitoring(): RestaurantHeartbeat[] {
  return restaurants.map((r) => {
    const isOnline = Math.random() < 0.8;
    const minutesAgo = isOnline ? Math.floor(Math.random() * 5) : 10 + Math.floor(Math.random() * 50);
    const lastHeartbeat = new Date(Date.now() - minutesAgo * 60_000).toISOString();
    return { restaurantId: r.id, name: r.name, isOnline, lastHeartbeat };
  });
}
