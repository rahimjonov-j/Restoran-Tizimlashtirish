import {
  PrismaClient,
  RestaurantStatus,
  OrderStatus,
  OrderItemStatus,
  PrintJobStatus,
  TableStatus,
  DiscountType,
  DiscountTarget,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { Rng } from './seed/rng';
import {
  DISH_POOL,
  CATEGORY_NAMES,
  STATION_NAMES,
  WAITER_NAMES,
  EXPENSE_CATEGORIES,
  ORDER_NOTES,
  DishSeed,
} from './seed/data.uzbek-dishes';
import { ordersForDay, randomHourMinute, daysAgo, atTime } from './seed/generators';

const prisma = new PrismaClient();
const rng = new Rng(20260703);
const SALT_ROUNDS = 10;

const SUPERADMIN_PHONE = '+998901234567';
const DEFAULT_PASSWORD = 'demo1234';
const HISTORY_DAYS = 60;

let phoneCounter = 1000001;
function nextPhone(): string {
  const local = String(phoneCounter).padStart(7, '0');
  phoneCounter += 1;
  return `+99890${local}`;
}

interface SeededWaiter {
  id: string;
  name: string;
  phone: string;
  pin: string;
}

interface SeededMenuItem {
  id: string;
  name: string;
  price: number;
  stationId: string;
  categoryId: string;
}

interface SeededDiscount {
  id: string;
  type: DiscountType;
  value: number;
  target: DiscountTarget;
  menuItemId: string | null;
  validFrom: Date;
  validTo: Date;
}

interface SeededTable {
  id: string;
  hallId: string;
  number: number;
}

interface RestaurantSeed {
  restaurantId: string;
  restaurantName: string;
  adminPhone: string;
  waiters: SeededWaiter[];
  menuItems: SeededMenuItem[];
  tables: SeededTable[];
  discounts: SeededDiscount[];
  stationIdByName: Map<string, string>;
}

async function reset() {
  await prisma.printJob.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.discount.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.table.deleteMany();
  await prisma.hall.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.station.deleteMany();
  await prisma.userRestaurant.deleteMany();
  await prisma.user.deleteMany();
  await prisma.restaurant.deleteMany();
}

async function seedSuperadmin() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, SALT_ROUNDS);
  await prisma.user.create({
    data: {
      name: 'Superadmin',
      phone: SUPERADMIN_PHONE,
      passwordHash,
      role: 'SUPERADMIN',
    },
  });
}

async function seedRestaurant(name: string, address: string, phone: string): Promise<RestaurantSeed> {
  const restaurant = await prisma.restaurant.create({
    data: { name, address, phone, status: RestaurantStatus.ACTIVE, tariff: 'pro' },
  });

  // Admin
  const adminPhone = nextPhone();
  const adminPasswordHash = await bcrypt.hash(DEFAULT_PASSWORD, SALT_ROUNDS);
  const admin = await prisma.user.create({
    data: { name: `${name} admin`, phone: adminPhone, passwordHash: adminPasswordHash, role: 'ADMIN' },
  });
  await prisma.userRestaurant.create({ data: { userId: admin.id, restaurantId: restaurant.id } });

  // Waiters
  const waiterCount = rng.int(4, 5);
  const waiterNames = rng.pickMany(WAITER_NAMES, waiterCount);
  const waiters: SeededWaiter[] = [];
  for (const waiterName of waiterNames) {
    const phoneNum = nextPhone();
    const pin = String(rng.int(1000, 9999));
    const [passwordHash, pinHash] = await Promise.all([
      bcrypt.hash(DEFAULT_PASSWORD, SALT_ROUNDS),
      bcrypt.hash(pin, SALT_ROUNDS),
    ]);
    const waiter = await prisma.user.create({
      data: { name: waiterName, phone: phoneNum, passwordHash, pinHash, role: 'WAITER' },
    });
    await prisma.userRestaurant.create({ data: { userId: waiter.id, restaurantId: restaurant.id } });
    waiters.push({ id: waiter.id, name: waiterName, phone: phoneNum, pin });
  }

  // Stations
  const stationIdByName = new Map<string, string>();
  for (const stationName of STATION_NAMES) {
    const station = await prisma.station.create({
      data: {
        restaurantId: restaurant.id,
        name: stationName,
        printerIp: `192.168.1.${rng.int(10, 250)}`,
        printerPort: 9100,
        isActive: true,
      },
    });
    stationIdByName.set(stationName, station.id);
  }

  // Categories
  const categoryIdByName = new Map<string, string>();
  for (let i = 0; i < CATEGORY_NAMES.length; i++) {
    const category = await prisma.category.create({
      data: { restaurantId: restaurant.id, name: CATEGORY_NAMES[i], sortOrder: i },
    });
    categoryIdByName.set(CATEGORY_NAMES[i], category.id);
  }

  // Menu items (25-30 per restaurant, sampled from the shared dish pool)
  const dishSelection: DishSeed[] = rng.pickMany(DISH_POOL, rng.int(25, 30));
  const menuItems: SeededMenuItem[] = [];
  for (const dish of dishSelection) {
    const price = Math.round(rng.int(dish.priceMin, dish.priceMax) / 500) * 500;
    const menuItem = await prisma.menuItem.create({
      data: {
        restaurantId: restaurant.id,
        categoryId: categoryIdByName.get(dish.category)!,
        stationId: stationIdByName.get(dish.station)!,
        name: dish.name,
        price,
        isAvailable: true,
      },
    });
    menuItems.push({ id: menuItem.id, name: dish.name, price, stationId: menuItem.stationId, categoryId: menuItem.categoryId });
  }

  // Halls + tables (2 halls, 15 tables: 9 + 6)
  const hallMain = await prisma.hall.create({ data: { restaurantId: restaurant.id, name: 'Asosiy zal' } });
  const hallTerrace = await prisma.hall.create({ data: { restaurantId: restaurant.id, name: 'Yozgi terassa' } });

  const tables: SeededTable[] = [];
  for (let n = 1; n <= 9; n++) {
    const table = await prisma.table.create({
      data: { restaurantId: restaurant.id, hallId: hallMain.id, number: n, status: TableStatus.FREE },
    });
    tables.push({ id: table.id, hallId: hallMain.id, number: n });
  }
  for (let n = 1; n <= 6; n++) {
    const table = await prisma.table.create({
      data: { restaurantId: restaurant.id, hallId: hallTerrace.id, number: n, status: TableStatus.FREE },
    });
    tables.push({ id: table.id, hallId: hallTerrace.id, number: n });
  }

  // Discounts (2-3): whole-order percent, an item-level flat amount
  const discounts: SeededDiscount[] = [];
  const orderDiscount = await prisma.discount.create({
    data: {
      restaurantId: restaurant.id,
      type: DiscountType.PERCENT,
      value: 10,
      target: DiscountTarget.ORDER,
      validFrom: daysAgo(30),
      validTo: daysAgo(-30),
      isActive: true,
    },
  });
  discounts.push({
    id: orderDiscount.id,
    type: orderDiscount.type,
    value: orderDiscount.value,
    target: orderDiscount.target,
    menuItemId: null,
    validFrom: orderDiscount.validFrom,
    validTo: orderDiscount.validTo,
  });

  const popularItem = rng.pick(menuItems);
  const itemDiscount = await prisma.discount.create({
    data: {
      restaurantId: restaurant.id,
      type: DiscountType.AMOUNT,
      value: 5000,
      target: DiscountTarget.ITEM,
      menuItemId: popularItem.id,
      validFrom: daysAgo(45),
      validTo: daysAgo(-45),
      isActive: true,
    },
  });
  discounts.push({
    id: itemDiscount.id,
    type: itemDiscount.type,
    value: itemDiscount.value,
    target: itemDiscount.target,
    menuItemId: itemDiscount.menuItemId,
    validFrom: itemDiscount.validFrom,
    validTo: itemDiscount.validTo,
  });

  // Expenses (34 entries across the 60-day window)
  const expenseRows: { amount: number; category: string; note?: string; date: Date }[] = [];
  expenseRows.push({ amount: 5000000, category: 'Ijara', note: "Oylik ijara to'lovi", date: daysAgo(5) });
  expenseRows.push({ amount: 5000000, category: 'Ijara', note: "Oylik ijara to'lovi", date: daysAgo(35) });
  expenseRows.push({ amount: 9000000, category: 'Ish haqi', note: "Xodimlar oylik maoshi", date: daysAgo(3) });
  expenseRows.push({ amount: 9200000, category: 'Ish haqi', note: "Xodimlar oylik maoshi", date: daysAgo(33) });
  for (let i = 0; i < 4; i++) {
    expenseRows.push({ amount: rng.int(800000, 1500000), category: 'Kommunal', note: 'Kommunal xizmatlar', date: daysAgo(rng.int(0, HISTORY_DAYS)) });
  }
  for (let i = 0; i < 20; i++) {
    expenseRows.push({ amount: rng.int(150000, 900000), category: "Ta'minot", note: "Oziq-ovqat mahsulotlari", date: daysAgo(rng.int(0, HISTORY_DAYS)) });
  }
  for (let i = 0; i < 6; i++) {
    expenseRows.push({ amount: rng.int(50000, 300000), category: 'Boshqa', note: undefined, date: daysAgo(rng.int(0, HISTORY_DAYS)) });
  }
  for (const row of expenseRows) {
    await prisma.expense.create({ data: { restaurantId: restaurant.id, ...row } });
  }

  return {
    restaurantId: restaurant.id,
    restaurantName: name,
    adminPhone,
    waiters,
    menuItems,
    tables,
    discounts,
    stationIdByName,
  };
}

function computeTotals(
  items: { menuItemId: string; price: number; qty: number }[],
  discounts: SeededDiscount[],
  orderDate: Date,
) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const isActiveOn = (d: SeededDiscount) => d.validFrom <= orderDate && orderDate <= d.validTo;

  let discountAmount = 0;
  const orderDiscount = discounts.find((d) => d.target === DiscountTarget.ORDER && isActiveOn(d));
  const itemDiscount = discounts.find(
    (d) => d.target === DiscountTarget.ITEM && isActiveOn(d) && items.some((i) => i.menuItemId === d.menuItemId),
  );

  if (orderDiscount && rng.bool(0.3)) {
    discountAmount =
      orderDiscount.type === DiscountType.PERCENT
        ? Math.round((subtotal * orderDiscount.value) / 100)
        : orderDiscount.value;
  } else if (itemDiscount && rng.bool(0.3)) {
    const line = items.find((i) => i.menuItemId === itemDiscount.menuItemId)!;
    const lineTotal = line.price * line.qty;
    discountAmount =
      itemDiscount.type === DiscountType.PERCENT
        ? Math.round((lineTotal * itemDiscount.value) / 100)
        : Math.min(itemDiscount.value, lineTotal);
  }

  const total = Math.max(subtotal - discountAmount, 0);
  return { subtotal, discountAmount, total };
}

async function seedOrdersForRestaurant(seed: RestaurantSeed): Promise<number> {
  let totalOrders = 0;
  const openTablesToday: { tableId: string; status: TableStatus }[] = [];

  for (let dayIndex = HISTORY_DAYS - 1; dayIndex >= 0; dayIndex--) {
    const date = daysAgo(dayIndex);
    const isToday = dayIndex === 0;
    const orderCount = ordersForDay(rng, date);
    const openCount = isToday ? Math.min(orderCount, rng.int(5, 8)) : 0;

    for (let i = 0; i < orderCount; i++) {
      const waiter = rng.pick(seed.waiters);
      const table = rng.pick(seed.tables);
      const { hour, minute } = randomHourMinute(rng);
      const createdAt = atTime(date, hour, minute);

      const itemCount = rng.int(2, 6);
      const chosenItems = rng.pickMany(seed.menuItems, itemCount);
      const orderItemsInput = chosenItems.map((mi) => ({
        menuItemId: mi.id,
        price: mi.price,
        qty: rng.int(1, 3),
        note: rng.bool(0.15) ? rng.pick(ORDER_NOTES) : undefined,
        stationId: mi.stationId,
      }));

      const { discountAmount, total } = computeTotals(orderItemsInput, seed.discounts, createdAt);

      const isOpenOrder = isToday && i >= orderCount - openCount;
      const status = isOpenOrder ? rng.pick([OrderStatus.SENT, OrderStatus.PREPARING, OrderStatus.READY]) : OrderStatus.CLOSED;

      const order = await prisma.order.create({
        data: {
          restaurantId: seed.restaurantId,
          tableId: table.id,
          waiterId: waiter.id,
          status,
          total,
          discountAmount,
          createdAt,
          syncedAt: status === OrderStatus.CLOSED ? createdAt : null,
          items: {
            create: orderItemsInput.map((oi) => ({
              restaurantId: seed.restaurantId,
              menuItemId: oi.menuItemId,
              stationId: oi.stationId,
              qty: oi.qty,
              price: oi.price,
              note: oi.note,
              status: status === OrderStatus.CLOSED ? OrderItemStatus.SERVED : OrderItemStatus.PENDING,
            })),
          },
        },
        include: { items: true },
      });

      // Group items by station and write matching print_jobs directly (no BullMQ dependency in seed).
      const itemsByStation = new Map<string, typeof order.items>();
      for (const item of order.items) {
        const list = itemsByStation.get(item.stationId) ?? [];
        list.push(item);
        itemsByStation.set(item.stationId, list);
      }
      for (const [stationId, stationItems] of itemsByStation) {
        const payload = {
          orderId: order.id,
          restaurantId: seed.restaurantId,
          stationId,
          tableNumber: table.number,
          waiterName: waiter.name,
          items: stationItems.map((si) => {
            const menuItem = seed.menuItems.find((mi) => mi.id === si.menuItemId);
            return { name: menuItem?.name ?? 'Noma\'lum taom', qty: si.qty, price: si.price, note: si.note ?? undefined };
          }),
          createdAt: createdAt.toISOString(),
        };
        await prisma.printJob.create({
          data: {
            orderId: order.id,
            restaurantId: seed.restaurantId,
            stationId,
            payload,
            status: status === OrderStatus.CLOSED ? PrintJobStatus.PRINTED : PrintJobStatus.PENDING,
            attempts: status === OrderStatus.CLOSED ? 1 : 0,
          },
        });
      }

      if (isOpenOrder) {
        openTablesToday.push({
          tableId: table.id,
          status: rng.bool(0.75) ? TableStatus.OCCUPIED : TableStatus.BILL_REQUESTED,
        });
      }

      totalOrders += 1;
    }
  }

  for (const { tableId, status } of openTablesToday) {
    await prisma.table.update({ where: { id: tableId }, data: { status } });
  }

  return totalOrders;
}

async function main() {
  console.log('Resetting database...');
  await reset();

  console.log('Seeding superadmin...');
  await seedSuperadmin();

  console.log('Seeding restaurants...');
  const chinor = await seedRestaurant('Chinor', "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12", nextPhone());
  const riviera = await seedRestaurant('Riviera', "Toshkent sh., Yunusobod tumani, Amir Temur ko'chasi 45", nextPhone());

  console.log('Seeding order history (60 days)...');
  const chinorOrders = await seedOrdersForRestaurant(chinor);
  const rivieraOrders = await seedOrdersForRestaurant(riviera);
  const totalOrders = chinorOrders + rivieraOrders;

  console.log('\n================ SEED COMPLETE ================');
  console.log(`Restaurants: Chinor, Riviera`);
  console.log(`Total orders created: ${totalOrders} (Chinor: ${chinorOrders}, Riviera: ${rivieraOrders})`);
  console.log('\n--- Login credentials (password for all accounts: %s) ---', DEFAULT_PASSWORD);
  console.log(`Superadmin: ${SUPERADMIN_PHONE}`);
  console.log(`Chinor admin: ${chinor.adminPhone}`);
  console.log(`Riviera admin: ${riviera.adminPhone}`);
  console.log('\nChinor waiters:');
  for (const w of chinor.waiters) console.log(`  ${w.name} - ${w.phone} (PIN: ${w.pin})`);
  console.log('\nRiviera waiters:');
  for (const w of riviera.waiters) console.log(`  ${w.name} - ${w.phone} (PIN: ${w.pin})`);
  console.log('=================================================\n');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
