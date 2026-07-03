import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { useDiscounts, useDeleteDiscount } from '@/api/hooks/useDiscounts';
import { useMenuItems } from '@/api/hooks/useMenu';
import { DiscountFormDialog } from '@/features/discounts/DiscountFormDialog';
import { formatDate } from '@/lib/utils';
import type { Discount } from '@/api/types';

export function DiscountsPage() {
  const { t } = useTranslation('common');
  const discountsQuery = useDiscounts();
  const menuQuery = useMenuItems();
  const deleteMutation = useDeleteDiscount();
  const [open, setOpen] = useState(false);

  const menuItemsById = useMemo(() => {
    const map = new Map((menuQuery.data ?? []).map((item) => [item.id, item.name]));
    return map;
  }, [menuQuery.data]);

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(t('success'));
    } catch {
      toast.error(t('error'));
    }
  };

  const columns = useMemo<ColumnDef<Discount>[]>(
    () => [
      {
        header: t('discounts.type'),
        accessorKey: 'type',
        cell: ({ row }) => (row.original.type === 'PERCENT' ? t('discounts.percent') : t('discounts.amount')),
      },
      {
        header: t('discounts.amount'),
        accessorKey: 'value',
        cell: ({ row }) => (row.original.type === 'PERCENT' ? `${row.original.value}%` : row.original.value),
      },
      {
        header: t('discounts.target'),
        accessorKey: 'target',
        cell: ({ row }) =>
          row.original.target === 'ORDER'
            ? t('discounts.order')
            : (menuItemsById.get(row.original.menuItemId ?? '') ?? t('discounts.item')),
      },
      {
        header: t('discounts.validFrom'),
        accessorKey: 'validFrom',
        cell: ({ row }) => formatDate(row.original.validFrom),
      },
      {
        header: t('discounts.validTo'),
        accessorKey: 'validTo',
        cell: ({ row }) => formatDate(row.original.validTo),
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
      {
        header: t('actions'),
        id: 'actions',
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(row.original.id);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, menuItemsById],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('discounts.title')}</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t('discounts.addDiscount')}
        </Button>
      </div>

      <DataTable columns={columns} data={discountsQuery.data ?? []} isLoading={discountsQuery.isLoading} />

      <DiscountFormDialog open={open} onOpenChange={setOpen} menuItems={menuQuery.data ?? []} />
    </div>
  );
}
