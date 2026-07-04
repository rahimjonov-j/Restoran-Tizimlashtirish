import { apiClient, isInlineMock, requireWaiterIdFromToken } from '../client';
import { resolveCreateOrder, resolveAddOrderItems, resolveRequestBill, resolveGetMyOrders, resolveGetOrder } from '../mocks/resolvers';
import type { Order, CreateOrderPayload, AddOrderItemsPayload, RequestBillPayload } from '../types';

export async function getOrder(orderId: string): Promise<Order> {
  if (isInlineMock()) return resolveGetOrder(orderId);
  const { data } = await apiClient.get<Order>(`/orders/${orderId}`);
  return data;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  if (isInlineMock()) return resolveCreateOrder(payload, requireWaiterIdFromToken());
  const { data } = await apiClient.post<Order>('/orders', payload);
  return data;
}

export async function addOrderItems(orderId: string, payload: AddOrderItemsPayload): Promise<Order> {
  if (isInlineMock()) return resolveAddOrderItems(orderId, payload);
  const { data } = await apiClient.post<Order>(`/orders/${orderId}/items`, payload);
  return data;
}

export async function requestBill(orderId: string, payload: RequestBillPayload): Promise<Order> {
  if (isInlineMock()) return resolveRequestBill(orderId, payload);
  const { data } = await apiClient.post<Order>(`/orders/${orderId}/request-bill`, payload);
  return data;
}

export async function getMyOrders(date: string): Promise<Order[]> {
  if (isInlineMock()) return resolveGetMyOrders(requireWaiterIdFromToken(), date);
  const { data } = await apiClient.get<Order[]>('/waiter/my-orders', { params: { date } });
  return data;
}
