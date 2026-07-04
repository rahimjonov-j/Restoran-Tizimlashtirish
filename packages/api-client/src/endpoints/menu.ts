import { apiClient, isInlineMock } from '../client';
import { resolveGetMenu } from '../mocks/resolvers';
import type { MenuCategory, MenuItem } from '../types';

export interface MenuResponse {
  categories: MenuCategory[];
  items: MenuItem[];
}

export async function getMenu(restaurantId: string): Promise<MenuResponse> {
  if (isInlineMock()) return resolveGetMenu(restaurantId);
  const { data } = await apiClient.get<MenuResponse>('/waiter/menu', { params: { restaurantId } });
  return data;
}
