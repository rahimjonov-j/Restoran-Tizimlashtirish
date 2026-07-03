import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ColumnDef } from '@tanstack/react-table';
import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/common/DataTable';
import { usePrintJobs, useRetryPrintJob } from '@/api/hooks/usePrintJobs';
import { formatDateTime } from '@/lib/utils';
import type { PrintJob } from '@/api/types';

export function FailedPrintJobsTable() {
  const { t } = useTranslation('common');
  const { data, isLoading } = usePrintJobs('FAILED');
  const retryMutation = useRetryPrintJob();

  const handleRetry = async (id: string) => {
    try {
      await retryMutation.mutateAsync(id);
      toast.success(t('success'));
    } catch {
      toast.error(t('error'));
    }
  };

  const columns = useMemo<ColumnDef<PrintJob>[]>(
    () => [
      { header: 'ID', accessorKey: 'id', cell: ({ row }) => row.original.id.slice(0, 8) },
      { header: t('orders.table'), accessorFn: (row) => row.payload.tableNumber, id: 'table' },
      { header: t('orders.waiter'), accessorFn: (row) => row.payload.waiterName, id: 'waiter' },
      { header: 'Attempts', accessorKey: 'attempts' },
      { header: t('createdAt'), accessorKey: 'createdAt', cell: ({ row }) => formatDateTime(row.original.createdAt) },
      {
        header: t('actions'),
        id: 'actions',
        cell: ({ row }) => (
          <Button size="sm" variant="outline" onClick={() => handleRetry(row.original.id)}>
            <RotateCw className="mr-1 h-3.5 w-3.5" />
            {t('stations.retry')}
          </Button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t],
  );

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">{t('stations.failedJobs')}</h2>
      <DataTable columns={columns} data={data ?? []} isLoading={isLoading} />
    </div>
  );
}
