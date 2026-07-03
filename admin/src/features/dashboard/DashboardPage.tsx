import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Wallet, ClipboardList, Receipt, TrendingUp, TrendingDown } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useDashboardData } from '@/api/hooks/useDashboard';
import { formatMoney, formatDate } from '@/lib/utils';
import type { TableStatus } from '@/api/types';

const CHART_PRIMARY = '#1B7A43';

const STATUS_STYLE: Record<TableStatus, string> = {
  FREE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  OCCUPIED: 'bg-amber-100 text-amber-800 border-amber-200',
  BILL_REQUESTED: 'bg-rose-100 text-rose-800 border-rose-200',
};

export function DashboardPage() {
  const { t } = useTranslation('common');
  const { summary, revenue, topItems, tables } = useDashboardData();

  const statusLabel: Record<TableStatus, string> = {
    FREE: t('tables.free'),
    OCCUPIED: t('tables.occupied'),
    BILL_REQUESTED: t('tables.billRequested'),
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('nav.dashboard')}</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summary.isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : (
          <>
            <StatCard title={t('dashboard.todayRevenue')} value={formatMoney(summary.data?.revenue ?? 0)} icon={Wallet} />
            <StatCard title={t('dashboard.todayOrders')} value={summary.data?.orderCount ?? 0} icon={ClipboardList} />
            <StatCard title={t('dashboard.avgCheck')} value={formatMoney(summary.data?.avgCheck ?? 0)} icon={Receipt} />
            <StatCard title={t('dashboard.expenses')} value={formatMoney(summary.data?.expenses ?? 0)} icon={TrendingDown} />
            <StatCard title={t('dashboard.netProfit')} value={formatMoney(summary.data?.netProfit ?? 0)} icon={TrendingUp} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('dashboard.weeklyRevenue')}</CardTitle>
          </CardHeader>
          <CardContent>
            {revenue.isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={revenue.data ?? []} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(214 20% 90%)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => formatDate(v)}
                    tick={{ fontSize: 12, fill: 'hsl(215 16% 47%)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: 'hsl(215 16% 47%)' }}
                    tickFormatter={(v: number) => new Intl.NumberFormat('uz-UZ', { notation: 'compact' }).format(v)}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatMoney(value), t('dashboard.todayRevenue')]}
                    labelFormatter={(label: string) => formatDate(label)}
                  />
                  <Bar dataKey="revenue" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.topItems')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {topItems.isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)
            ) : topItems.data && topItems.data.length > 0 ? (
              topItems.data.map((item, idx) => (
                <div key={item.menuItemId} className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                      {idx + 1}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span className="shrink-0 text-muted-foreground">{item.totalQty}x</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">{t('noResults')}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.activeTables')}</CardTitle>
        </CardHeader>
        <CardContent>
          {tables.isLoading ? (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
              {(tables.data ?? []).map((table) => (
                <div
                  key={table.id}
                  className={`flex flex-col items-center justify-center gap-1 rounded-md border p-3 text-center ${STATUS_STYLE[table.status]}`}
                >
                  <span className="text-base font-bold">#{table.number}</span>
                  <Badge variant="outline" className="border-none bg-transparent p-0 text-[10px] font-medium">
                    {statusLabel[table.status]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
