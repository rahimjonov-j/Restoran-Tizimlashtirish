import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useReportsWaiters } from '@/api/hooks/useReports';
import { formatMoney } from '@/lib/utils';

export function WaiterStatsPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useReportsWaiters();

  const waiter = data?.find((w) => w.waiterId === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/waiters')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">{waiter?.name ?? t('waiters.title')}</h1>
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : waiter ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('waiters.orderCount')}</CardTitle>
            </CardHeader>
            <CardContent className="text-xl font-bold">{waiter.orderCount}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('waiters.totalRevenue')}</CardTitle>
            </CardHeader>
            <CardContent className="text-xl font-bold">{formatMoney(waiter.totalRevenue)}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('waiters.avgCheck')}</CardTitle>
            </CardHeader>
            <CardContent className="text-xl font-bold">{formatMoney(waiter.avgCheck)}</CardContent>
          </Card>
        </div>
      ) : (
        <p className="text-muted-foreground">{t('noResults')}</p>
      )}
    </div>
  );
}
