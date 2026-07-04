import { apiClient, isInlineMock } from '../client';
import { resolveLoginPin } from '../mocks/resolvers';
import type { LoginPinPayload, LoginPinResult } from '../types';

export async function loginWithPin(payload: LoginPinPayload): Promise<LoginPinResult> {
  if (isInlineMock()) return resolveLoginPin(payload);
  const { data } = await apiClient.post<LoginPinResult>('/waiter/login', payload);
  return data;
}
