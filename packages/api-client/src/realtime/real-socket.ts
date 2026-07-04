import type { RealtimeClient } from './types';

/**
 * Placeholder for the future socket.io-based realtime client. Backend doesn't exist yet,
 * so there's nothing to connect to — see API_CONTRACT.md for the documented `order:update` /
 * `menu:availability` event contract the backend developer should implement.
 */
let warned = false;
function warnOnce(): void {
  if (warned) return;
  warned = true;
  // eslint-disable-next-line no-console
  console.warn('[api-client] Real realtime transport is not implemented yet (VITE_API_MODE=real). Falling back to no-op.');
}

export const realRealtimeClient: RealtimeClient = {
  subscribeToOrderUpdates() {
    warnOnce();
    return () => {};
  },
  subscribeToMenuAvailability() {
    warnOnce();
    return () => {};
  },
};
