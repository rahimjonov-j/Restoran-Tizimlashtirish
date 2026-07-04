import type { Money, ISODateString } from './common';
import type { QuickNoteTag } from './menu';

export type OrderStatus = 'OPEN' | 'BILL_REQUESTED' | 'CLOSED';
export type OrderItemStatus = 'SENT' | 'PREPARING' | 'READY';

export interface OrderItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  unitPrice: Money;
  quantity: number;
  note: string | null;
  quickNotes: QuickNoteTag[];
  status: OrderItemStatus;
  sentAt: ISODateString;
}

export interface Order {
  id: string;
  restaurantId: string;
  tableId: string;
  tableNumber: number;
  waiterId: string;
  waiterName: string;
  status: OrderStatus;
  items: OrderItem[];
  total: Money;
  createdAt: ISODateString;
}

export interface NewOrderLine {
  menuItemId: string;
  quantity: number;
  note: string | null;
  quickNotes: QuickNoteTag[];
}

export interface CreateOrderPayload {
  uuid: string;
  tableId: string;
  items: NewOrderLine[];
}

export interface AddOrderItemsPayload {
  uuid: string;
  items: NewOrderLine[];
}

export interface RequestBillPayload {
  uuid: string;
}
