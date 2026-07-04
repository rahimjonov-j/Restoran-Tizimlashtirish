import type { Order } from '../../types';

function minutesAgo(n: number): string {
  return new Date(Date.now() - n * 60_000).toISOString();
}

/** Seed "today" orders backing the occupied/bill-requested demo tables and the My Orders tab. */
export const orders: Order[] = [
  {
    id: 'order-1',
    restaurantId: 'rest-1',
    tableId: 't-1-2',
    tableNumber: 2,
    waiterId: 'w-1',
    waiterName: 'Aziz Karimov',
    status: 'OPEN',
    total: 70000 + 16000,
    createdAt: minutesAgo(18),
    items: [
      { id: 'oi-1-1', menuItemId: 'item-1-1', menuItemName: 'Osh (palov)', unitPrice: 35000, quantity: 2, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(18) },
      { id: 'oi-1-2', menuItemId: 'item-1-10', menuItemName: 'Qora choy', unitPrice: 8000, quantity: 2, note: null, quickNotes: [], status: 'PREPARING', sentAt: minutesAgo(18) },
    ],
  },
  {
    id: 'order-2',
    restaurantId: 'rest-1',
    tableId: 't-1-4',
    tableNumber: 4,
    waiterId: 'w-1',
    waiterName: 'Aziz Karimov',
    status: 'BILL_REQUESTED',
    total: 32000 + 24000,
    createdAt: minutesAgo(42),
    items: [
      { id: 'oi-2-1', menuItemId: 'item-1-2', menuItemName: "Lag'mon", unitPrice: 32000, quantity: 1, note: 'Piyozsiz', quickNotes: ['NO_ONION'], status: 'READY', sentAt: minutesAgo(42) },
      { id: 'oi-2-2', menuItemId: 'item-1-6', menuItemName: 'Achchiq-chuchuk', unitPrice: 12000, quantity: 2, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(42) },
    ],
  },
  {
    id: 'order-3',
    restaurantId: 'rest-1',
    tableId: 't-2-1',
    tableNumber: 1,
    waiterId: 'w-2',
    waiterName: 'Dilnoza Yusupova',
    status: 'OPEN',
    total: 28000 * 2,
    createdAt: minutesAgo(6),
    items: [
      { id: 'oi-3-1', menuItemId: 'item-1-3', menuItemName: 'Manti', unitPrice: 28000, quantity: 2, note: null, quickNotes: [], status: 'SENT', sentAt: minutesAgo(6) },
    ],
  },
  {
    id: 'order-4',
    restaurantId: 'rest-1',
    tableId: 't-3-2',
    tableNumber: 2,
    waiterId: 'w-1',
    waiterName: 'Aziz Karimov',
    status: 'OPEN',
    total: 33000 + 14000,
    createdAt: minutesAgo(3),
    items: [
      { id: 'oi-4-1', menuItemId: 'item-1-5', menuItemName: 'Dimlama', unitPrice: 33000, quantity: 1, note: 'Achchiq', quickNotes: ['SPICY'], status: 'SENT', sentAt: minutesAgo(3) },
      { id: 'oi-4-2', menuItemId: 'item-1-12', menuItemName: 'Kompot', unitPrice: 10000 + 4000, quantity: 1, note: null, quickNotes: [], status: 'SENT', sentAt: minutesAgo(3) },
    ],
  },
  {
    id: 'order-5',
    restaurantId: 'rest-2',
    tableId: 't-4-2',
    tableNumber: 2,
    waiterId: 'w-4',
    waiterName: 'Nodira Egamova',
    status: 'OPEN',
    total: 30000 + 22000,
    createdAt: minutesAgo(25),
    items: [
      { id: 'oi-5-1', menuItemId: 'item-2-2', menuItemName: "Lag'mon", unitPrice: 30000, quantity: 1, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(25) },
      { id: 'oi-5-2', menuItemId: 'item-2-8', menuItemName: 'Oliv salat', unitPrice: 20000 + 2000, quantity: 1, note: null, quickNotes: [], status: 'PREPARING', sentAt: minutesAgo(25) },
    ],
  },
  {
    id: 'order-6',
    restaurantId: 'rest-2',
    tableId: 't-4-3',
    tableNumber: 3,
    waiterId: 'w-5',
    waiterName: 'Sardor Toshev',
    status: 'BILL_REQUESTED',
    total: 12000 * 3,
    createdAt: minutesAgo(55),
    items: [
      { id: 'oi-6-1', menuItemId: 'item-2-1', menuItemName: 'Somsa', unitPrice: 12000, quantity: 3, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(55) },
    ],
  },
  // Closed earlier-today orders — populate Aziz's "Mening buyurtmalarim" history beyond just open tables.
  {
    id: 'order-7',
    restaurantId: 'rest-1',
    tableId: 't-1-1',
    tableNumber: 1,
    waiterId: 'w-1',
    waiterName: 'Aziz Karimov',
    status: 'CLOSED',
    total: 35000 + 8000 * 2,
    createdAt: minutesAgo(140),
    items: [
      { id: 'oi-7-1', menuItemId: 'item-1-1', menuItemName: 'Osh (palov)', unitPrice: 35000, quantity: 1, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(140) },
      { id: 'oi-7-2', menuItemId: 'item-1-10', menuItemName: 'Qora choy', unitPrice: 8000, quantity: 2, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(140) },
    ],
  },
  {
    id: 'order-8',
    restaurantId: 'rest-1',
    tableId: 't-3-1',
    tableNumber: 1,
    waiterId: 'w-1',
    waiterName: 'Aziz Karimov',
    status: 'CLOSED',
    total: 22000 + 12000,
    createdAt: minutesAgo(200),
    items: [
      { id: 'oi-8-1', menuItemId: 'item-1-9', menuItemName: 'Sezar salat', unitPrice: 22000, quantity: 1, note: null, quickNotes: ['SEPARATE_DISH'], status: 'READY', sentAt: minutesAgo(200) },
      { id: 'oi-8-2', menuItemId: 'item-1-13', menuItemName: 'Coca-Cola 0.5L', unitPrice: 12000, quantity: 1, note: null, quickNotes: [], status: 'READY', sentAt: minutesAgo(200) },
    ],
  },
];
