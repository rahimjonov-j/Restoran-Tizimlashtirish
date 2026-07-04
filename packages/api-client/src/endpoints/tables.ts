import { apiClient, isInlineMock, requireWaiterIdFromToken } from '../client';
import { resolveGetTables, type GetTablesResult } from '../mocks/resolvers';

export type { GetTablesResult };

export async function getTables(restaurantId: string): Promise<GetTablesResult> {
  if (isInlineMock()) return resolveGetTables(restaurantId, requireWaiterIdFromToken());
  const { data } = await apiClient.get<GetTablesResult>('/waiter/tables', { params: { restaurantId } });
  return data;
}
