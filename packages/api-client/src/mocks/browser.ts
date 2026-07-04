import { getApiMode, getMockTransport } from '../config';
import { handlers } from './handlers';

/**
 * Starts the MSW service worker when running in mock+msw transport. No-op in 'inline'
 * transport (client.ts calls resolvers directly there) and in 'real' mode. Await this
 * before rendering the app so the first requests don't race the worker's registration.
 */
export async function startMockWorker(): Promise<void> {
  if (getApiMode() !== 'mock' || getMockTransport() !== 'msw') return;
  const { setupWorker } = await import('msw/browser');
  const worker = setupWorker(...handlers);
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: '/mockServiceWorker.js' },
  });
}
