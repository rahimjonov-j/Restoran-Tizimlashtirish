import type { OrderItemStatus } from '../types';

export interface OrderUpdateEvent {
  orderId: string;
  itemId: string;
  itemStatus: OrderItemStatus;
}

export interface MenuAvailabilityEvent {
  menuItemId: string;
  isAvailable: boolean;
}

export type Unsubscribe = () => void;

export interface RealtimeClient {
  subscribeToOrderUpdates(cb: (event: OrderUpdateEvent) => void): Unsubscribe;
  subscribeToMenuAvailability(cb: (event: MenuAvailabilityEvent) => void): Unsubscribe;
}
