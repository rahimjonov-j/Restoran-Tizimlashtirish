import { http, HttpResponse } from 'msw';
import { getApiBaseUrl } from '../config';
import { ApiError } from '../utils/api-error';
import {
  resolveLoginPin,
  resolveGetTables,
  resolveGetMenu,
  resolveCreateOrder,
  resolveAddOrderItems,
  resolveRequestBill,
  resolveGetMyOrders,
  resolveGetOrder,
} from './resolvers';
import { mockDelay } from '../utils/delay';

const base = getApiBaseUrl();

function waiterIdFromRequest(request: Request): string {
  const auth = request.headers.get('authorization') ?? '';
  const token = auth.replace(/^Bearer\s+/i, '');
  const [, waiterId] = token.split('.');
  if (!waiterId) throw new ApiError(401, 'Tizimga kirilmagan', 'UNAUTHENTICATED');
  return waiterId;
}

function errorResponse(error: unknown): HttpResponse<Record<string, unknown>> {
  if (error instanceof ApiError) {
    return HttpResponse.json({ message: error.message, code: error.code, details: error.details }, { status: error.status });
  }
  return HttpResponse.json({ message: 'Kutilmagan xatolik' }, { status: 500 });
}

export const handlers = [
  http.post(`${base}/waiter/login`, async ({ request }) => {
    await mockDelay();
    try {
      const payload = await request.json();
      return HttpResponse.json(resolveLoginPin(payload as never));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.get(`${base}/waiter/tables`, async ({ request }) => {
    await mockDelay();
    try {
      const url = new URL(request.url);
      const restaurantId = url.searchParams.get('restaurantId') ?? '';
      return HttpResponse.json(resolveGetTables(restaurantId, waiterIdFromRequest(request)));
    } catch (error) {
      return errorResponse(error);
    }
  }),


  http.get(`${base}/waiter/menu`, async ({ request }) => {
    await mockDelay();
    const url = new URL(request.url);
    const restaurantId = url.searchParams.get('restaurantId') ?? '';
    return HttpResponse.json(resolveGetMenu(restaurantId));
  }),

  http.get(`${base}/orders/:orderId`, async ({ params }) => {
    await mockDelay();
    try {
      return HttpResponse.json(resolveGetOrder(params.orderId as string));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.post(`${base}/orders`, async ({ request }) => {
    await mockDelay();
    try {
      const payload = await request.json();
      return HttpResponse.json(resolveCreateOrder(payload as never, waiterIdFromRequest(request)));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.post(`${base}/orders/:orderId/items`, async ({ request, params }) => {
    await mockDelay();
    try {
      const payload = await request.json();
      return HttpResponse.json(resolveAddOrderItems(params.orderId as string, payload as never));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.post(`${base}/orders/:orderId/request-bill`, async ({ request, params }) => {
    await mockDelay();
    try {
      const payload = await request.json();
      return HttpResponse.json(resolveRequestBill(params.orderId as string, payload as never));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.get(`${base}/waiter/my-orders`, async ({ request }) => {
    await mockDelay();
    try {
      const url = new URL(request.url);
      const date = url.searchParams.get('date') ?? 'today';
      return HttpResponse.json(resolveGetMyOrders(waiterIdFromRequest(request), date));
    } catch (error) {
      return errorResponse(error);
    }
  }),
];
