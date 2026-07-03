import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useHalls } from '@/api/hooks/useHalls';
import { useTables } from '@/api/hooks/useTables';
import { TableFormDialog } from '@/features/tables/TableFormDialog';
import type { RestaurantTable, TableStatus } from '@/api/types';

const STATUS_STYLE: Record<TableStatus, string> = {
  FREE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  OCCUPIED: 'bg-amber-100 text-amber-800 border-amber-200',
  BILL_REQUESTED: 'bg-rose-100 text-rose-800 border-rose-200',
};

export function TablesPage() {
  const { t } = useTranslation('common');
  const hallsQuery = useHalls();
  const tablesQuery = useTables();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RestaurantTable | null>(null);
  const [defaultHallId, setDefaultHallId] = useState<string | undefined>(undefined);

  const statusLabel: Record<TableStatus, string> = {
    FREE: t('tables.free'),
    OCCUPIED: t('tables.occupied'),
    BILL_REQUESTED: t('tables.billRequested'),
  };

  const tablesByHall = useMemo(() => {
    const map = new Map<string, RestaurantTable[]>();
    for (const table of tablesQuery.data ?? []) {
      const list = map.get(table.hallId) ?? [];
      list.push(table);
      map.set(table.hallId, list);
    }
    return map;
  }, [tablesQuery.data]);

  const openCreate = (hallId?: string) => {
    setEditing(null);
    setDefaultHallId(hallId);
    setOpen(true);
  };

  const openEdit = (table: RestaurantTable) => {
    setEditing(table);
    setDefaultHallId(undefined);
    setOpen(true);
  };

  const isLoading = hallsQuery.isLoading || tablesQuery.isLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('tables.title')}</h1>
        <Button onClick={() => openCreate()}>
          <Plus className="mr-2 h-4 w-4" />
          {t('tables.addTable')}
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-6">
          {(hallsQuery.data ?? []).map((hall) => (
            <Card key={hall.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{hall.name}</CardTitle>
                <Button size="sm" variant="outline" onClick={() => openCreate(hall.id)}>
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  {t('tables.addTable')}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                  {(tablesByHall.get(hall.id) ?? []).map((table) => (
                    <button
                      key={table.id}
                      type="button"
                      onClick={() => openEdit(table)}
                      className={`group relative flex flex-col items-center justify-center gap-1 rounded-md border p-3 text-center transition-transform hover:scale-105 ${STATUS_STYLE[table.status]}`}
                    >
                      <Pencil className="absolute right-1 top-1 h-3 w-3 opacity-0 transition-opacity group-hover:opacity-60" />
                      <span className="text-base font-bold">#{table.number}</span>
                      <span className="text-[10px] font-medium">{statusLabel[table.status]}</span>
                    </button>
                  ))}
                  {(tablesByHall.get(hall.id) ?? []).length === 0 && (
                    <p className="col-span-full text-sm text-muted-foreground">{t('noResults')}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {(hallsQuery.data ?? []).length === 0 && (
            <p className="text-center text-sm text-muted-foreground">{t('noResults')}</p>
          )}
        </div>
      )}

      <TableFormDialog open={open} onOpenChange={setOpen} table={editing} halls={hallsQuery.data ?? []} defaultHallId={defaultHallId} />
    </div>
  );
}
