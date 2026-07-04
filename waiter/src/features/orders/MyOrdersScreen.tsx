import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getMyOrders } from '@restaurant-system/api-client';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatSom } from '@/lib/format';
import { MyOrdersListItem } from './MyOrdersListItem';

export function MyOrdersScreen() {
  const { t } = useTranslation();
  const { data: orders, isLoading } = useQuery({
    queryKey: ['myOrders', 'today'],
    queryFn: () => getMyOrders('today'),
    refetchInterval: 20_000,
  });

  const total = orders?.reduce((sum, o) => sum + o.total, 0) ?? 0;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-bold mb-3">{t('orders.myOrders')}</h1>
        <div className="bg-brand text-white rounded-card p-4 flex items-center justify-between">
          <div>
            <div className="text-sm opacity-80">{t('orders.todayTotal')}</div>
            <div className="text-2xl font-extrabold tabular-nums">{formatSom(total)}</div>
          </div>
          <div className="text-sm font-semibold opacity-90">{t('orders.todayCount', { count: orders?.length ?? 0 })}</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-2">
        {isLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        {orders?.length === 0 && <div className="text-center text-gray-400 mt-8">{t('orders.empty')}</div>}
        {orders?.map((order) => (
          <MyOrdersListItem key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}
