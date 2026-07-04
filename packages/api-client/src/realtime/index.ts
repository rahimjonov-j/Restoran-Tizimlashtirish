import { getApiMode } from '../config';
import { mockRealtimeClient } from './mock-timer';
import { realRealtimeClient } from './real-socket';
import type { OrderUpdateEvent, MenuAvailabilityEvent, Unsubscribe } from './types';

export type { OrderUpdateEvent, MenuAvailabilityEvent, Unsubscribe };

function client() {
  return getApiMode() === 'real' ? realRealtimeClient : mockRealtimeClient;
}

export function subscribeToOrderUpdates(cb: (event: OrderUpdateEvent) => void): Unsubscribe {
  return client().subscribeToOrderUpdates(cb);
}

export function subscribeToMenuAvailability(cb: (event: MenuAvailabilityEvent) => void): Unsubscribe {
  return client().subscribeToMenuAvailability(cb);
}
