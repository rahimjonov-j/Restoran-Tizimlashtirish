import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getTables, type WaiterTable } from '@restaurant-system/api-client';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { HallTabs } from './HallTabs';
import { TableCard } from './TableCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { tapHaptic } from '@/lib/haptics';
import { getPendingNewOrderTableIds } from '@/lib/db/outbox';

export function TablesScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const restaurant = useAuthStore((s) => s.restaurant);
  const startForTable = useCartStore((s) => s.startForTable);
  const [activeHallId, setActiveHallId] = useState<string | null>(null);
  const [pendingTableIds, setPendingTableIds] = useState<Set<string>>(new Set());

  const { data, isLoading } = useQuery({
    queryKey: ['tables', restaurant?.id],
    queryFn: () => getTables(restaurant!.id),
    enabled: !!restaurant,
    refetchInterval: 15_000,
  });

  useEffect(() => {
    if (data?.halls.length && !activeHallId) setActiveHallId(data.halls[0].id);
  }, [data, activeHallId]);

  useEffect(() => {
    const tick = () => void getPendingNewOrderTableIds().then(setPendingTableIds);
    tick();
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, []);

  function openTable(table: WaiterTable) {
    if (table.status === 'FREE') {
      startForTable(table.id, table.number);
      navigate(`/menu/${table.id}`);
    } else if (table.openOrderId) {
      navigate(`/orders/${table.openOrderId}`);
    }
  }

  const visibleTables = data?.tables.filter((tbl) => tbl.hallId === activeHallId) ?? [];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex items-center justify-between px-4 pt-4">
        <div>
          <div className="text-xs text-gray-500">{restaurant?.name}</div>
          <h1 className="text-xl font-bold">{t('tables.title')}</h1>
        </div>
        <button
          type="button"
          aria-label="settings"
          className="w-12 h-12 flex items-center justify-center active:scale-90 transition-transform"
          onClick={() => {
            tapHaptic();
            navigate('/settings');
          }}
        >
          <Settings size={22} className="text-gray-500" />
        </button>
      </div>

      {data && <HallTabs halls={data.halls} activeId={activeHallId} onSelect={setActiveHallId} />}

      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <div className="grid grid-cols-3 gap-3 mt-2">
          {isLoading &&
            Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
          {visibleTables.map((tbl) => (
            <TableCard key={tbl.id} table={tbl} onOpen={openTable} pendingSync={pendingTableIds.has(tbl.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
