import axios from 'axios';
import { getApiBaseUrl, getApiMode, getMockTransport } from './config';
import { ApiError } from './utils/api-error';

let authTokenGetter: () => string | null = () => null;

/** Called once by the consuming app (waiter) to wire its auth store's token into this package. */
export function setAuthTokenGetter(fn: () => string | null): void {
  authTokenGetter = fn;
}

export const apiClient = axios.create({ baseURL: getApiBaseUrl() });

apiClient.interceptors.request.use((requestConfig) => {
  const token = authTokenGetter();
  if (token) {
    requestConfig.headers = requestConfig.headers ?? {};
    requestConfig.headers.Authorization = `Bearer ${token}`;
  }
  return requestConfig;
});

/** True when endpoint functions should call resolvers.ts directly instead of issuing an HTTP request. */
export function isInlineMock(): boolean {
  return getApiMode() === 'mock' && getMockTransport() === 'inline';
}

/**
 * Mock tokens look like "mock-token.<waiterId>.<issuedAt>" (see resolvers.ts#resolveLoginPin).
 * A real backend would decode a proper JWT instead — this is the mock's stand-in for that.
 */
export function requireWaiterIdFromToken(): string {
  const token = authTokenGetter();
  if (!token) throw new ApiError(401, 'Tizimga kirilmagan', 'UNAUTHENTICATED');
  const [, waiterId] = token.split('.');
  if (!waiterId) throw new ApiError(401, "Token noto'g'ri", 'INVALID_TOKEN');
  return waiterId;
}
