import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useOrderDetail } from '@/api/hooks/useOrders';
import { formatMoney, formatDateTime } from '@/lib/utils';
import type { OrderStatus, PrintJobStatus } from '@/api/types';

const STATUS_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'success' | 'warning'> = {
  SENT: 'secondary',
  PREPARING: 'warning',
  READY: 'default',
  CLOSED: 'success',
};

const PRINT_STATUS_VARIANT: Record<PrintJobStatus, 'default' | 'secondary' | 'success' | 'destructive'> = {
  PENDING: 'secondary',
  PRINTED: 'success',
  FAILED: 'destructive',
};

export function OrderDetailPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useOrderDetail(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return <p className="text-muted-foreground">{t('noResults')}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/orders')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">
          {t('orders.detail')} · #{order.table.number}
        </h1>
        <Badge variant={STATUS_VARIANT[order.status]}>{order.status}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('orders.table')}</CardTitle>
          </CardHeader>
          <CardContent className="text-lg font-semibold">#{order.table.number}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('orders.waiter')}</CardTitle>
          </CardHeader>
          <CardContent className="text-lg font-semibold">{order.waiter.name}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('orders.total')}</CardTitle>
          </CardHeader>
          <CardContent className="text-lg font-semibold">{formatMoney(order.total)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('orders.date')}</CardTitle>
          </CardHeader>
          <CardContent className="text-lg font-semibold">{formatDateTime(order.createdAt)}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('orders.items')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('name')}</TableHead>
                <TableHead>{t('menu.station')}</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>{t('menu.price')}</TableHead>
                <TableHead>{t('orders.note')}</TableHead>
                <TableHead>{t('status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.menuItem.name}</TableCell>
                  <TableCell>{item.station.name}</TableCell>
                  <TableCell>{item.qty}</TableCell>
                  <TableCell>{formatMoney(item.price)}</TableCell>
                  <TableCell className="text-muted-foreground">{item.note ?? '—'}</TableCell>
                  <TableCell>{item.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('stations.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>Attempts</TableHead>
                <TableHead>{t('createdAt')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.printJobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="font-mono text-xs">{job.id.slice(0, 8)}</TableCell>
                  <TableCell>
                    <Badge variant={PRINT_STATUS_VARIANT[job.status]}>{job.status}</Badge>
                  </TableCell>
                  <TableCell>{job.attempts}</TableCell>
                  <TableCell>{formatDateTime(job.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
