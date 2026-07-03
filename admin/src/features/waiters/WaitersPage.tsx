import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Lock, Unlock, KeyRound } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import {
  useWaiters,
  useBlockWaiter,
  useUnblockWaiter,
  useResetWaiterPin,
} from '@/api/hooks/useWaiters';
import { useReportsWaiters } from '@/api/hooks/useReports';
import { formatMoney } from '@/lib/utils';
import { AddWaiterDialog } from '@/features/waiters/AddWaiterDialog';
import type { Waiter, WaiterReportItem } from '@/api/types';

export function WaitersPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const waitersQuery = useWaiters();
  const rankingQuery = useReportsWaiters();
  const blockMutation = useBlockWaiter();
  const unblockMutation = useUnblockWaiter();
  const resetPinMutation = useResetWaiterPin();
  const [addOpen, setAddOpen] = useState(false);

  const handleBlockToggle = async (waiter: Waiter) => {
    try {
      if (waiter.isBlocked) {
        await unblockMutation.mutateAsync(waiter.id);
      } else {
        await blockMutation.mutateAsync(waiter.id);
      }
      toast.success(t('success'));
    } catch {
      toast.error(t('error'));
    }
  };

  const handleResetPin = async (waiter: Waiter) => {
    try {
      const { pin } = await resetPinMutation.mutateAsync(waiter.id);
      toast.success(`${t('waiters.pinReset')}: ${pin}`, { duration: 15000 });
    } catch {
      toast.error(t('error'));
    }
  };

  const listColumns = useMemo<ColumnDef<Waiter>[]>(
    () => [
      { header: t('name'), accessorKey: 'name' },
      { header: t('phone'), accessorKey: 'phone' },
      {
        header: t('status'),
        accessorKey: 'isBlocked',
        cell: ({ row }) => (
          <Badge variant={row.original.isBlocked ? 'destructive' : 'success'}>
            {row.original.isBlocked ? t('waiters.block') : t('waiters.unblock')}
          </Badge>
        ),
      },
      {
        header: t('actions'),
        id: 'actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                handleBlockToggle(row.original);
              }}
            >
              {row.original.isBlocked ? (
                <Unlock className="mr-1 h-3.5 w-3.5" />
              ) : (
                <Lock className="mr-1 h-3.5 w-3.5" />
              )}
              {row.original.isBlocked ? t('waiters.unblock') : t('waiters.block')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                handleResetPin(row.original);
              }}
            >
              <KeyRound className="mr-1 h-3.5 w-3.5" />
              {t('waiters.resetPin')}
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t],
  );

  const rankingColumns = useMemo<ColumnDef<WaiterReportItem>[]>(
    () => [
      { header: t('name'), accessorKey: 'name' },
      { header: t('waiters.orderCount'), accessorKey: 'orderCount' },
      {
        header: t('waiters.totalRevenue'),
        accessorKey: 'totalRevenue',
        cell: ({ row }) => formatMoney(row.original.totalRevenue),
      },
      {
        header: t('waiters.avgCheck'),
        accessorKey: 'avgCheck',
        cell: ({ row }) => formatMoney(row.original.avgCheck),
      },
    ],
    [t],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('waiters.title')}</h1>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t('waiters.addWaiter')}
        </Button>
      </div>

      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">{t('waiters.title')}</TabsTrigger>
          <TabsTrigger value="ranking">{t('waiters.ranking')}</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <DataTable
            columns={listColumns}
            data={waitersQuery.data ?? []}
            isLoading={waitersQuery.isLoading}
            searchable
            onRowClick={(row) => navigate(`/waiters/${row.id}`)}
          />
        </TabsContent>
        <TabsContent value="ranking">
          <DataTable columns={rankingColumns} data={rankingQuery.data ?? []} isLoading={rankingQuery.isLoading} />
        </TabsContent>
      </Tabs>

      <AddWaiterDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
