import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import type { CreateOrderPayload, AddOrderItemsPayload } from '@restaurant-system/api-client';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { CartLineItem } from './CartLineItem';
import { useCartStore, cartTotal } from '@/stores/cart.store';
import { formatSom } from '@/lib/format';
import { enqueueCreateOrder, enqueueAddItems } from '@/lib/db/outbox';
import { tapHaptic } from '@/lib/haptics';

export function CartScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tableId, tableNumber, orderId, lines, clear } = useCartStore();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    if (!tableId || lines.length === 0 || sending) return;
    tapHaptic();
    setSending(true);

    const items = lines.map((l) => ({
      menuItemId: l.menuItemId,
      quantity: l.quantity,
      note: l.note,
      quickNotes: l.quickNotes,
    }));

    if (orderId) {
      const payload: AddOrderItemsPayload = { uuid: crypto.randomUUID(), items };
      await enqueueAddItems(orderId, payload);
    } else {
      const payload: CreateOrderPayload = { uuid: crypto.randomUUID(), tableId, items };
      await enqueueCreateOrder(payload);
    }

    setSent(true);
    const targetOrderId = orderId;
    clear();
    setTimeout(() => navigate(targetOrderId ? `/orders/${targetOrderId}` : '/', { replace: true }), 500);
  }

  if (lines.length === 0 && !sent) {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        <TopBar title={t('cart.title')} />
        <div className="flex-1 flex items-center justify-center text-gray-400">{t('cart.empty')}</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <TopBar title={t('tables.tableNumber', { number: tableNumber })} />

      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {lines.map((line) => (
          <CartLineItem key={line.localId} line={line} />
        ))}
      </div>

      <div className="px-4 py-3 border-t border-gray-100 safe-bottom">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-500 font-medium">{t('cart.total')}</span>
          <span className="text-2xl font-extrabold tabular-nums">{formatSom(cartTotal(lines))}</span>
        </div>
        <Button size="large" className="w-full" disabled={sending} onClick={send}>
          {sent ? (
            <span className="flex items-center justify-center gap-2">
              <Check size={20} /> {t('cart.sent')}
            </span>
          ) : (
            t('cart.send')
          )}
        </Button>
      </div>
    </div>
  );
}
