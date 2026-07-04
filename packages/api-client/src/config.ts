export type ApiMode = 'mock' | 'real';
export type MockTransport = 'msw' | 'inline';

/**
 * Backend switch: set VITE_API_MODE=real once the real backend exists. No other
 * app code changes — every consumer of this package goes through getApiMode()/getMockTransport().
 */
export function getApiMode(): ApiMode {
  const raw = import.meta.env.VITE_API_MODE;
  return raw === 'real' ? 'real' : 'mock';
}

/**
 * Only relevant when getApiMode() === 'mock'. 'msw' registers a real service worker
 * (used for pnpm dev). 'inline' calls mock resolvers in-process with no service worker,
 * so it doesn't collide with vite-plugin-pwa's Workbox SW during production build+preview
 * (used for the Lighthouse/installability verification pass).
 */
export function getMockTransport(): MockTransport {
  const raw = import.meta.env.VITE_MOCK_TRANSPORT;
  return raw === 'inline' ? 'inline' : 'msw';
}

export function getApiBaseUrl(): string {
  return import.meta.env.VITE_API_URL ?? '/api';
}
