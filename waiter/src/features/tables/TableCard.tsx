import type { WaiterTable } from '@restaurant-system/api-client';
import { useTranslation } from 'react-i18next';
import { formatSom } from '@/lib/format';
import { tapHaptic } from '@/lib/haptics';

const STATUS_STYLES: Record<WaiterTable['status'], string> = {
  FREE: 'border-gray-200 bg-white',
  OCCUPIED: 'border-brand bg-brand-50',
  BILL_REQUESTED: 'border-amber-500 bg-amber-50',
};

interface TableCardProps {
  table: WaiterTable;
  onOpen: (table: WaiterTable) => void;
  /** A CREATE_ORDER for this table is still sitting in the offline outbox — server doesn't know about it yet. */
  pendingSync?: boolean;
}

export function TableCard({ table, onOpen, pendingSync }: TableCardProps) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      disabled={pendingSync}
      onClick={() => {
        tapHaptic();
        onOpen(table);
      }}
      className={`h-28 rounded-card border-2 flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform disabled:active:scale-100 ${
        pendingSync ? 'border-amber-400 bg-amber-50' : STATUS_STYLES[table.status]
      }`}
    >
      <span className="text-3xl font-extrabold tabular-nums">{table.number}</span>
      {pendingSync ? (
        <span className="text-xs font-semibold text-amber-600">{t('orders.pending')}</span>
      ) : (
        table.status !== 'FREE' &&
        table.openOrderTotal !== null && (
          <span className="text-xs font-semibold tabular-nums text-gray-700">{formatSom(table.openOrderTotal)}</span>
        )
      )}
    </button>
  );
}
