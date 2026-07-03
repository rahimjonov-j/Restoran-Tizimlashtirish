// Shared API entity types, mirroring API_CONTRACT.md

export interface Category {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
}

export interface Station {
  id: string;
  restaurantId: string;
  name: string;
  printerIp: string | null;
  printerPort: number | null;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  stationId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  category: { id: string; name: string };
  station: { id: string; name: string };
}

export interface Hall {
  id: string;
  restaurantId: string;
  name: string;
}

export type TableStatus = 'FREE' | 'OCCUPIED' | 'BILL_REQUESTED';

export interface RestaurantTable {
  id: string;
  hallId: string;
  restaurantId: string;
  number: number;
  status: TableStatus;
  hall: { id: string; name: string };
}

export interface Waiter {
  id: string;
  name: string;
  phone: string;
  isBlocked: boolean;
}

export type DiscountType = 'PERCENT' | 'AMOUNT';
export type DiscountTarget = 'ITEM' | 'ORDER';

export interface Discount {
  id: string;
  restaurantId: string;
  type: DiscountType;
  value: number;
  target: DiscountTarget;
  menuItemId: string | null;
  validFrom: string;
  validTo: string;
  isActive: boolean;
}

export interface Expense {
  id: string;
  restaurantId: string;
  amount: number;
  category: string;
  note: string | null;
  date: string;
}

export type OrderStatus = 'SENT' | 'PREPARING' | 'READY' | 'CLOSED';

export interface OrderListItem {
  id: string;
  status: OrderStatus;
  total: number;
  discountAmount: number;
  createdAt: string;
  syncedAt: string | null;
  table: { id: string; number: number };
  waiter: { id: string; name: string };
}

export interface OrderListResponse {
  items: OrderListItem[];
  total: number;
}

export type OrderItemStatus = 'PENDING' | 'PRINTED' | 'DONE' | string;

export interface OrderItemDetail {
  id: string;
  orderId: string;
  restaurantId: string;
  menuItemId: string;
  stationId: string;
  qty: number;
  price: number;
  note: string | null;
  status: OrderItemStatus;
  menuItem: { id: string; name: string };
  station: { id: string; name: string };
}

export type PrintJobStatus = 'PENDING' | 'PRINTED' | 'FAILED';

export interface OrderPrintJob {
  id: string;
  stationId: string;
  status: PrintJobStatus;
  attempts: number;
  createdAt: string;
}

export interface OrderDetail {
  id: string;
  restaurantId: string;
  tableId: string;
  waiterId: string;
  status: OrderStatus;
  total: number;
  discountAmount: number;
  createdAt: string;
  syncedAt: string | null;
  table: { id: string; number: number; hallId: string };
  waiter: { id: string; name: string };
  items: OrderItemDetail[];
  printJobs: OrderPrintJob[];
}

export interface PrintJobPayloadItem {
  name: string;
  qty: number;
  price: number;
  note: string | null;
}

export interface PrintJobPayload {
  printJobId: string;
  restaurantId: string;
  stationId: string;
  orderId: string;
  tableNumber: number;
  waiterName: string;
  items: PrintJobPayloadItem[];
  createdAt: string;
}

export interface PrintJob {
  id: string;
  orderId: string;
  restaurantId: string;
  stationId: string;
  payload: PrintJobPayload;
  status: PrintJobStatus;
  attempts: number;
  createdAt: string;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
  orderCount: number;
}

export interface TopItem {
  menuItemId: string;
  name: string;
  totalQty: number;
  totalRevenue: number;
}

export interface WaiterReportItem {
  waiterId: string;
  name: string;
  orderCount: number;
  totalRevenue: number;
  avgCheck: number;
}

export interface ReportsSummary {
  revenue: number;
  orderCount: number;
  avgCheck: number;
  expenses: number;
  netProfit: number;
}
