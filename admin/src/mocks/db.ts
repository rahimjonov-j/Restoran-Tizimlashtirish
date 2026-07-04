// In-memory demo data store. Replaces the real backend while it's being built —
// see README.md "Demo rejim" section. Everything here resets on page reload.
import type {
  Category,
  Discount,
  Expense,
  Hall,
  MenuItem,
  OrderDetail,
  OrderItemDetail,
  OrderPrintJob,
  OrderStatus,
  PrintJob,
  RestaurantTable,
  Station,
  TableStatus,
  Waiter,
} from '@/api/types';

export const DEMO_RESTAURANT = {
  id: 'r1',
  name: 'Osiyo Taomlari',
  address: "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12",
  status: 'ACTIVE' as const,
  tariff: 'standard',
};

export interface DemoUser {
  id: string;
  name: string;
  phone: string;
  password: string;
  role: 'ADMIN' | 'WAITER';
}

export const DEMO_ADMIN: DemoUser = {
  id: 'user-admin-1',
  name: 'Aziz Administrator',
  phone: '+998907654321',
  password: 'demo1234',
  role: 'ADMIN',
};

let uidCounter = 1;
export function uid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

function isoDaysAgo(days: number, hour = 12, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateOnlyDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return localDateKey(d);
}

// ---------- Categories ----------
export const categories: Category[] = [
  { id: 'cat-1', restaurantId: DEMO_RESTAURANT.id, name: 'Issiq taomlar', sortOrder: 1 },
  { id: 'cat-2', restaurantId: DEMO_RESTAURANT.id, name: 'Salatlar', sortOrder: 2 },
  { id: 'cat-3', restaurantId: DEMO_RESTAURANT.id, name: 'Ichimliklar', sortOrder: 3 },
  { id: 'cat-4', restaurantId: DEMO_RESTAURANT.id, name: 'Desertlar', sortOrder: 4 },
];

// ---------- Stations ----------
export const stations: Station[] = [
  { id: 'st-1', restaurantId: DEMO_RESTAURANT.id, name: 'Issiq bo\'lim', printerIp: '192.168.1.101', printerPort: 9100, isActive: true },
  { id: 'st-2', restaurantId: DEMO_RESTAURANT.id, name: 'Salqin bo\'lim', printerIp: '192.168.1.102', printerPort: 9100, isActive: true },
  { id: 'st-3', restaurantId: DEMO_RESTAURANT.id, name: 'Bar', printerIp: null, printerPort: null, isActive: true },
];

// ---------- Halls ----------
export const halls: Hall[] = [
  { id: 'hall-1', restaurantId: DEMO_RESTAURANT.id, name: 'Asosiy zal' },
  { id: 'hall-2', restaurantId: DEMO_RESTAURANT.id, name: 'VIP zal' },
  { id: 'hall-3', restaurantId: DEMO_RESTAURANT.id, name: 'Tashqi maydon' },
];

function hallOf(id: string) {
  const h = halls.find((x) => x.id === id)!;
  return { id: h.id, name: h.name };
}

// ---------- Tables ----------
const tableStatusPlan: Record<string, TableStatus> = {
  't-1': 'OCCUPIED',
  't-4': 'BILL_REQUESTED',
  't-7': 'OCCUPIED',
};
export const tables: RestaurantTable[] = [
  ...Array.from({ length: 6 }, (_, i) => i + 1).map((n) => ({
    id: `t-${n}`,
    hallId: 'hall-1',
    restaurantId: DEMO_RESTAURANT.id,
    number: n,
    status: tableStatusPlan[`t-${n}`] ?? 'FREE',
    hall: hallOf('hall-1'),
  })),
  ...Array.from({ length: 3 }, (_, i) => i + 1).map((n) => ({
    id: `t-${n + 6}`,
    hallId: 'hall-2',
    restaurantId: DEMO_RESTAURANT.id,
    number: n,
    status: tableStatusPlan[`t-${n + 6}`] ?? 'FREE',
    hall: hallOf('hall-2'),
  })),
  ...Array.from({ length: 3 }, (_, i) => i + 1).map((n) => ({
    id: `t-${n + 9}`,
    hallId: 'hall-3',
    restaurantId: DEMO_RESTAURANT.id,
    number: n,
    status: tableStatusPlan[`t-${n + 9}`] ?? 'FREE',
    hall: hallOf('hall-3'),
  })),
];

// ---------- Menu items ----------
function cat(id: string) {
  const c = categories.find((x) => x.id === id)!;
  return { id: c.id, name: c.name };
}
function station(id: string) {
  const s = stations.find((x) => x.id === id)!;
  return { id: s.id, name: s.name };
}

export const menuItems: MenuItem[] = [
  { id: 'mi-1', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-1', stationId: 'st-1', name: 'Lagman', price: 32000, imageUrl: null, isAvailable: true, category: cat('cat-1'), station: station('st-1') },
  { id: 'mi-2', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-1', stationId: 'st-1', name: 'Osh (Palov)', price: 28000, imageUrl: null, isAvailable: true, category: cat('cat-1'), station: station('st-1') },
  { id: 'mi-3', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-1', stationId: 'st-1', name: 'Norin', price: 30000, imageUrl: null, isAvailable: true, category: cat('cat-1'), station: station('st-1') },
  { id: 'mi-4', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-1', stationId: 'st-1', name: "Manti (5 dona)", price: 25000, imageUrl: null, isAvailable: true, category: cat('cat-1'), station: station('st-1') },
  { id: 'mi-5', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-1', stationId: 'st-1', name: "Shashlik (jo'ja)", price: 35000, imageUrl: null, isAvailable: false, category: cat('cat-1'), station: station('st-1') },
  { id: 'mi-6', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-1', stationId: 'st-1', name: 'Dimlama', price: 33000, imageUrl: null, isAvailable: true, category: cat('cat-1'), station: station('st-1') },
  { id: 'mi-7', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-2', stationId: 'st-2', name: 'Achichuk salat', price: 12000, imageUrl: null, isAvailable: true, category: cat('cat-2'), station: station('st-2') },
  { id: 'mi-8', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-2', stationId: 'st-2', name: 'Sezar salat', price: 24000, imageUrl: null, isAvailable: true, category: cat('cat-2'), station: station('st-2') },
  { id: 'mi-9', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-2', stationId: 'st-2', name: 'Vitamin salat', price: 15000, imageUrl: null, isAvailable: true, category: cat('cat-2'), station: station('st-2') },
  { id: 'mi-10', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-3', stationId: 'st-3', name: 'Qora choy', price: 5000, imageUrl: null, isAvailable: true, category: cat('cat-3'), station: station('st-3') },
  { id: 'mi-11', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-3', stationId: 'st-3', name: "Ko'k choy", price: 5000, imageUrl: null, isAvailable: true, category: cat('cat-3'), station: station('st-3') },
  { id: 'mi-12', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-3', stationId: 'st-3', name: 'Kola 0.5L', price: 8000, imageUrl: null, isAvailable: true, category: cat('cat-3'), station: station('st-3') },
  { id: 'mi-13', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-4', stationId: 'st-2', name: 'Napoleon tort', price: 18000, imageUrl: null, isAvailable: true, category: cat('cat-4'), station: station('st-2') },
  { id: 'mi-14', restaurantId: DEMO_RESTAURANT.id, categoryId: 'cat-4', stationId: 'st-2', name: 'Muzqaymoq', price: 10000, imageUrl: null, isAvailable: true, category: cat('cat-4'), station: station('st-2') },
];

// ---------- Waiters ----------
export const waiters: Waiter[] = [
  { id: 'w-1', name: 'Aziz Karimov', phone: '+998901112233', isBlocked: false },
  { id: 'w-2', name: 'Dilnoza Yusupova', phone: '+998902223344', isBlocked: false },
  { id: 'w-3', name: 'Bekzod Rashidov', phone: '+998903334455', isBlocked: true },
];

// ---------- Discounts ----------
export const discounts: Discount[] = [
  {
    id: 'disc-1',
    restaurantId: DEMO_RESTAURANT.id,
    type: 'PERCENT',
    value: 10,
    target: 'ORDER',
    menuItemId: null,
    validFrom: dateOnlyDaysAgo(7),
    validTo: dateOnlyDaysAgo(-23),
    isActive: true,
  },
  {
    id: 'disc-2',
    restaurantId: DEMO_RESTAURANT.id,
    type: 'AMOUNT',
    value: 5000,
    target: 'ITEM',
    menuItemId: 'mi-5',
    validFrom: dateOnlyDaysAgo(3),
    validTo: dateOnlyDaysAgo(-10),
    isActive: true,
  },
];

// ---------- Expenses ----------
export const expenses: Expense[] = [
  { id: 'exp-1', restaurantId: DEMO_RESTAURANT.id, amount: 850000, category: 'Mahsulotlar', note: 'Go\'sht va sabzavot', date: dateOnlyDaysAgo(0) },
  { id: 'exp-2', restaurantId: DEMO_RESTAURANT.id, amount: 320000, category: 'Kommunal', note: "Elektr energiyasi", date: dateOnlyDaysAgo(1) },
  { id: 'exp-3', restaurantId: DEMO_RESTAURANT.id, amount: 4500000, category: 'Ish haqi', note: 'Haftalik ish haqi', date: dateOnlyDaysAgo(2) },
  { id: 'exp-4', restaurantId: DEMO_RESTAURANT.id, amount: 150000, category: 'Boshqa', note: 'Idish-tovoq', date: dateOnlyDaysAgo(3) },
  { id: 'exp-5', restaurantId: DEMO_RESTAURANT.id, amount: 620000, category: 'Mahsulotlar', note: null, date: dateOnlyDaysAgo(4) },
  { id: 'exp-6', restaurantId: DEMO_RESTAURANT.id, amount: 200000, category: 'Kommunal', note: 'Suv', date: dateOnlyDaysAgo(5) },
  { id: 'exp-7', restaurantId: DEMO_RESTAURANT.id, amount: 90000, category: 'Boshqa', note: 'Tozalash vositalari', date: dateOnlyDaysAgo(7) },
  { id: 'exp-8', restaurantId: DEMO_RESTAURANT.id, amount: 700000, category: 'Mahsulotlar', note: null, date: dateOnlyDaysAgo(9) },
];

// ---------- Orders (with items + print jobs) ----------
export const orders: OrderDetail[] = [];
export const printJobs: PrintJob[] = [];

function buildOrderItem(orderId: string, menuItem: MenuItem, qty: number, note: string | null): OrderItemDetail {
  return {
    id: uid('oi'),
    orderId,
    restaurantId: DEMO_RESTAURANT.id,
    menuItemId: menuItem.id,
    stationId: menuItem.stationId,
    qty,
    price: menuItem.price,
    note,
    status: 'DONE',
    menuItem: { id: menuItem.id, name: menuItem.name },
    station: station(menuItem.stationId),
  };
}

function seedOrders() {
  const availableItems = menuItems.filter((m) => m.isAvailable);
  const statusesForToday: OrderStatus[] = ['SENT', 'PREPARING', 'READY', 'CLOSED', 'CLOSED'];
  const notes = [null, null, null, 'piyozsiz', "achchiq bo'lsin", 'tez tayyorlang'];

  for (let dayOffset = 12; dayOffset >= 0; dayOffset -= 1) {
    const isToday = dayOffset === 0;
    const orderCount = isToday ? 8 : 14 + ((dayOffset * 7) % 9);

    for (let i = 0; i < orderCount; i += 1) {
      const orderId = uid('ord');
      const table = tables[(dayOffset * 3 + i) % tables.length];
      const waiter = waiters.filter((w) => !w.isBlocked)[(dayOffset + i) % waiters.filter((w) => !w.isBlocked).length];
      const itemCount = 1 + ((dayOffset + i) % 3);
      const pickedItems: OrderItemDetail[] = [];

      for (let k = 0; k < itemCount; k += 1) {
        const menuItem = availableItems[(dayOffset * 5 + i * 3 + k) % availableItems.length];
        const qty = 1 + ((i + k) % 3);
        const note = notes[(dayOffset + i + k) % notes.length];
        pickedItems.push(buildOrderItem(orderId, menuItem, qty, note));
      }

      const subtotal = pickedItems.reduce((sum, it) => sum + it.price * it.qty, 0);
      const applyOrderDiscount = (dayOffset + i) % 3 === 0;
      const discountAmount = applyOrderDiscount ? Math.round(subtotal * 0.1) : 0;
      const total = subtotal - discountAmount;

      const status: OrderStatus = isToday
        ? statusesForToday[i % statusesForToday.length]
        : 'CLOSED';

      const hour = 10 + ((i * 3 + dayOffset) % 11);
      const minute = (i * 17 + dayOffset * 7) % 60;
      const createdAt = isoDaysAgo(dayOffset, hour, minute);

      const stationIds = Array.from(new Set(pickedItems.map((it) => it.stationId)));
      const orderPrintJobs: OrderPrintJob[] = stationIds.map((stId, idx) => {
        const pjId = uid('pj');
        const isFailed = !isToday && (dayOffset + idx) % 9 === 0;
        const pjStatus: PrintJob['status'] = status === 'SENT' && idx === 0 ? 'PENDING' : isFailed ? 'FAILED' : 'PRINTED';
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
            items: pickedItems
              .filter((it) => it.stationId === stId)
              .map((it) => ({ name: it.menuItem.name, qty: it.qty, price: it.price, note: it.note })),
            createdAt,
          },
          status: pjStatus,
          attempts: pjStatus === 'FAILED' ? 1 + (idx % 3) : pjStatus === 'PRINTED' ? 1 : 0,
          createdAt,
        };
        printJobs.push(job);
        return { id: job.id, stationId: job.stationId, status: job.status, attempts: job.attempts, createdAt: job.createdAt };
      });

      orders.push({
        id: orderId,
        restaurantId: DEMO_RESTAURANT.id,
        tableId: table.id,
        waiterId: waiter.id,
        status,
        total,
        discountAmount,
        createdAt,
        syncedAt: status === 'CLOSED' ? createdAt : null,
        table: { id: table.id, number: table.number, hallId: table.hallId },
        waiter: { id: waiter.id, name: waiter.name },
        items: pickedItems,
        printJobs: orderPrintJobs,
      });
    }
  }

  orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

seedOrders();
