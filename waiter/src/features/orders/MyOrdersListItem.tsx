import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Order } from '@restaurant-system/api-client';
import { Card } from '@/components/ui/Card';
import { formatSom, formatClock } from '@/lib/format';
import { tapHaptic } from '@/lib/haptics';

const STATUS_KEY: Record<Order['status'], string> = {
  OPEN: 'open',
  BILL_REQUESTED: 'billRequested',
  CLOSED: 'closed',
};

const STATUS_COLOR: Record<Order['status'], string> = {
  OPEN: 'text-brand-700 bg-brand-50',
  BILL_REQUESTED: 'text-amber-700 bg-amber-50',
  CLOSED: 'text-gray-500 bg-gray-100',
};

export function MyOrdersListItem({ order }: { order: Order }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Card
      className="p-4 flex items-center justify-between active:scale-[0.98] transition-transform"
      onClick={() => {
        tapHaptic();
        if (order.status !== 'CLOSED') navigate(`/orders/${order.id}`);
      }}
    >
      <div>
        <div className="font-bold">{t('tables.tableNumber', { number: order.tableNumber })}</div>
        <div className="text-sm text-gray-500">{formatClock(order.createdAt)}</div>
      </div>
      <div className="text-right">
        <div className="font-bold tabular-nums">{formatSom(order.total)}</div>
        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOR[order.status]}`}>
          {t(`orders.${STATUS_KEY[order.status]}`)}
        </span>
      </div>
    </Card>
  );
}
