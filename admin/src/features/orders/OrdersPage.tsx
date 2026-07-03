import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ColumnDef, PaginationState } from '@tanstack/react-table';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/common/DataTable';
import { useOrdersList } from '@/api/hooks/useOrders';
import { useWaiters } from '@/api/hooks/useWaiters';
import { formatMoney, formatDateTime } from '@/lib/utils';
import type { OrderListItem, OrderStatus } from '@/api/types';

const ALL = '__all__';
const STATUSES: OrderStatus[] = ['SENT', 'PREPARING', 'READY', 'CLOSED'];

const STATUS_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'success' | 'warning'> = {
  SENT: 'secondary',
  PREPARING: 'warning',
  READY: 'default',
  CLOSED: 'success',
};

export function OrdersPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const waitersQuery = useWaiters();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [waiterId, setWaiterId] = useState(ALL);
  const [status, setStatus] = useState<string>(ALL);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 20 });

  const filter = useMemo(
    () => ({
      from: from || undefined,
      to: to || undefined,
      waiterId: waiterId === ALL ? undefined : waiterId,
      status: status === ALL ? undefined : (status as OrderStatus),
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
    }),
    [from, to, waiterId, status, pagination],
  );

  const ordersQuery = useOrdersList(filter);

  const columns = useMemo<ColumnDef<OrderListItem>[]>(
    () => [
      {
        header: t('orders.table'),
        accessorFn: (row) => row.table?.number,
        id: 'table',
        cell: ({ row }) => `#${row.original.table?.number}`,
      },
      {
        header: t('orders.waiter'),
        accessorFn: (row) => row.waiter?.name,
        id: 'waiter',
      },
      {
        header: t('status'),
        accessorKey: 'status',
        cell: ({ row }) => <Badge variant={STATUS_VARIANT[row.original.status]}>{row.original.status}</Badge>,
      },
      {
        header: t('orders.total'),
        accessorKey: 'total',
        cell: ({ row }) => formatMoney(row.original.total),
      },
      {
        header: t('orders.discount'),
        accessorKey: 'discountAmount',
        cell: ({ row }) => (row.original.discountAmount ? formatMoney(row.original.discountAmount) : '—'),
      },
      {
        header: t('orders.date'),
        accessorKey: 'createdAt',
        cell: ({ row }) => formatDateTime(row.original.createdAt),
      },
    ],
    [t],
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('orders.title')}</h1>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-4 p-4">
          <div className="space-y-1">
            <Label>{t('from')}</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>{t('to')}</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="w-48 space-y-1">
            <Label>{t('orders.waiter')}</Label>
            <Select value={waiterId} onValueChange={setWaiterId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t('all')}</SelectItem>
                {(waitersQuery.data ?? []).map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-48 space-y-1">
            <Label>{t('status')}</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t('all')}</SelectItem>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={ordersQuery.data?.items ?? []}
        isLoading={ordersQuery.isLoading}
        onRowClick={(row) => navigate(`/orders/${row.id}`)}
        manualPagination
        pagination={pagination}
        onPaginationChange={setPagination}
        pageCount={Math.ceil((ordersQuery.data?.total ?? 0) / pagination.pageSize) || 1}
      />
    </div>
  );
}
