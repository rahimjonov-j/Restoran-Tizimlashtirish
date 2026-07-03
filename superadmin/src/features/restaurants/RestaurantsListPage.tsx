import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { type ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Ban, CheckCircle2 } from 'lucide-react';
import { useBlockRestaurant, useRestaurants, useUnblockRestaurant } from '@/api/hooks/useRestaurants';
import type { RestaurantListItem } from '@/api/types';
import { DataTable } from '@/components/common/DataTable';
import { RestaurantFormDialog } from './RestaurantFormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';

export function RestaurantsListPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { data, isLoading } = useRestaurants();
  const blockRestaurant = useBlockRestaurant();
  const unblockRestaurant = useUnblockRestaurant();

  function handleToggleBlock(e: React.MouseEvent, restaurant: RestaurantListItem) {
    e.stopPropagation();
    const mutation = restaurant.status === 'ACTIVE' ? blockRestaurant : unblockRestaurant;
    mutation.mutate(restaurant.id, {
      onSuccess: () => toast.success(t('success')),
      onError: () => toast.error(t('error')),
    });
  }

  const columns = React.useMemo<ColumnDef<RestaurantListItem>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('name'),
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: 'status',
        header: t('status'),
        cell: ({ row }) =>
          row.original.status === 'ACTIVE' ? (
            <Badge variant="success">{t('restaurants.active')}</Badge>
          ) : (
            <Badge variant="destructive">{t('restaurants.blocked')}</Badge>
          ),
      },
      {
        accessorKey: 'tariff',
        header: t('restaurants.tariff'),
      },
      {
        accessorKey: 'orderCount',
        header: t('restaurants.orderCount'),
      },
      {
        accessorKey: 'createdAt',
        header: t('createdAt'),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: 'actions',
        header: t('actions'),
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => handleToggleBlock(e, row.original)}
            disabled={blockRestaurant.isPending || unblockRestaurant.isPending}
          >
            {row.original.status === 'ACTIVE' ? (
              <>
                <Ban className="mr-1.5 h-3.5 w-3.5" />
                {t('restaurants.block')}
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                {t('restaurants.unblock')}
              </>
            )}
          </Button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, blockRestaurant.isPending, unblockRestaurant.isPending],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{t('restaurants.title')}</h1>
        <RestaurantFormDialog />
      </div>
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data ?? []}
          searchPlaceholder={t('search')}
          onRowClick={(row) => navigate(`/restaurants/${row.id}`)}
        />
      )}
    </div>
  );
}
