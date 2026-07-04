import type { Money } from './common';

export type TableStatus = 'FREE' | 'OCCUPIED' | 'BILL_REQUESTED';

export interface WaiterTable {
  id: string;
  hallId: string;
  restaurantId: string;
  number: number;
  status: TableStatus;
  /** Present when status is OCCUPIED or BILL_REQUESTED. */
  openOrderId: string | null;
  openOrderTotal: Money | null;
  /** True if the current waiter owns the open order on this table. */
  isOwnOrder: boolean;
}
