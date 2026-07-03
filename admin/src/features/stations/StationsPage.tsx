import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { useStations } from '@/api/hooks/useStations';
import { StationFormDialog } from '@/features/stations/StationFormDialog';
import { FailedPrintJobsTable } from '@/features/stations/FailedPrintJobsTable';
import type { Station } from '@/api/types';

export function StationsPage() {
  const { t } = useTranslation('common');
  const stationsQuery = useStations();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Station | null>(null);

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const columns = useMemo<ColumnDef<Station>[]>(
    () => [
      { header: t('name'), accessorKey: 'name' },
      { header: t('stations.printerIp'), accessorKey: 'printerIp', cell: ({ row }) => row.original.printerIp ?? '—' },
      {
        header: t('stations.printerPort'),
        accessorKey: 'printerPort',
        cell: ({ row }) => row.original.printerPort ?? '—',
      },
      {
        header: t('status'),
        accessorKey: 'isActive',
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? 'success' : 'secondary'}>
            {row.original.isActive ? t('menu.available') : t('menu.stopList')}
          </Badge>
        ),
      },
    ],
    [t],
  );

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('stations.title')}</h1>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            {t('stations.addStation')}
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={stationsQuery.data ?? []}
          isLoading={stationsQuery.isLoading}
          onRowClick={(row) => {
            setEditing(row);
            setOpen(true);
          }}
        />
      </div>

      <FailedPrintJobsTable />

      <StationFormDialog open={open} onOpenChange={setOpen} station={editing} />
    </div>
  );
}
