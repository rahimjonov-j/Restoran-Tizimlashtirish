import type { OrderItemStatus } from '@restaurant-system/api-client';
import { useTranslation } from 'react-i18next';

const STYLES: Record<OrderItemStatus, string> = {
  SENT: 'bg-gray-100 text-gray-600',
  PREPARING: 'bg-amber-100 text-amber-700',
  READY: 'bg-brand-100 text-brand-700',
};

const LABEL_KEY: Record<OrderItemStatus, string> = {
  SENT: 'sent',
  PREPARING: 'preparing',
  READY: 'ready',
};

export function StatusBadge({ status }: { status: OrderItemStatus }) {
  const { t } = useTranslation();
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${STYLES[status]}`}>
      {t(LABEL_KEY[status])}
    </span>
  );
}
