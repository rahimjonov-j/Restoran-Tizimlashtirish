import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { Order, RequestBillPayload } from '@restaurant-system/api-client';
import { getOrder, subscribeToOrderUpdates } from '@restaurant-system/api-client';
import { TopBar } from '@/components/layout/TopBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatSom, formatClock } from '@/lib/format';
import { useWakeLock } from '@/lib/wakeLock';
import { useCartStore } from '@/stores/cart.store';
import { enqueueRequestBill, hasPendingActionsForOrder } from '@/lib/db/outbox';
import { tapHaptic } from '@/lib/haptics';

export function OrderDetailScreen() {
  const { t } = useTranslation();
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const startForExistingOrder = useCartStore((s) => s.startForExistingOrder);

  const queryKey = ['order', orderId];
  const { data: order, isLoading } = useQuery({
    queryKey,
    queryFn: () => getOrder(orderId!),
    enabled: !!orderId,
  });

  useWakeLock(!!order && order.status !== 'CLOSED');

  const [hasPendingSync, setHasPendingSync] = useState(false);
  useEffect(() => {
    if (!orderId) return;
    const tick = () => void hasPendingActionsForOrder(orderId).then(setHasPendingSync);
    tick();
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    return subscribeToOrderUpdates((event) => {
      if (event.orderId !== orderId) return;
      queryClient.setQueryData<Order | undefined>(queryKey, (current) => {
        if (!current) return current;
        return {
          ...current,
          items: current.items.map((item) => (item.id === event.itemId ? { ...item, status: event.itemStatus } : item)),
        };
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  function addItems() {
    if (!order) return;
    tapHaptic();
    startForExistingOrder(order.tableId, order.tableNumber, order.id);
    navigate(`/menu/${order.tableId}`);
  }

  async function requestBill() {
    if (!order) return;
    tapHaptic();
    const payload: RequestBillPayload = { uuid: crypto.randomUUID() };
    await enqueueRequestBill(order.id, payload);
    queryClient.setQueryData<Order | undefined>(queryKey, (current) => (current ? { ...current, status: 'BILL_REQUESTED' } : current));
    void queryClient.invalidateQueries({ queryKey: ['tables'] });
  }

  if (isLoading || !order) {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        <TopBar title={t('orders.title')} />
        <div className="flex-1 px-4 py-4 flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <TopBar title={t('tables.tableNumber', { number: order.tableNumber })} />

      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {order.status === 'BILL_REQUESTED' && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 text-sm font-semibold rounded-card px-3 py-2 text-center">
            {t('orders.billRequested')}
          </div>
        )}
        {hasPendingSync && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 text-sm font-semibold rounded-card px-3 py-2 text-center">
            {t('orders.waitingForConnection')}
          </div>
        )}
        {order.items.map((item) => (
          <div key={item.id} className="bg-white rounded-card p-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-semibold truncate">
                {item.quantity} × {item.menuItemName}
              </div>
              {(item.note || item.quickNotes.length > 0) && (
                <div className="text-sm text-gray-500 mt-0.5">
                  {[...item.quickNotes.map((tag) => t(`menu.quickNotes.${tag}`)), item.note].filter(Boolean).join(', ')}
                </div>
              )}
              <div className="text-xs text-gray-400 mt-1">{formatClock(item.sentAt)}</div>
            </div>
            <StatusBadge status={item.status} />
          </div>
        ))}
      </div>

      <div className="px-4 py-3 border-t border-gray-100 safe-bottom flex flex-col gap-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-gray-500 font-medium">{t('cart.total')}</span>
          <span className="text-2xl font-extrabold tabular-nums">{formatSom(order.total)}</span>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={addItems}>
            {t('orders.addItems')}
          </Button>
          {order.status === 'OPEN' && (
            <Button variant="secondary" className="flex-1" onClick={requestBill}>
              {t('orders.requestBill')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
