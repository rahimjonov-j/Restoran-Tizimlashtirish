import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useReportsRevenue, useReportsTopItems } from '@/api/hooks/useReports';
import { useExpenses } from '@/api/hooks/useExpenses';
import { AddExpenseDialog } from '@/features/reports/AddExpenseDialog';
import { formatMoney, formatDate } from '@/lib/utils';
import { downloadCsv } from '@/lib/csv';

const CHART_PRIMARY = '#1B7A43';

function defaultRange() {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
}

export function ReportsPage() {
  const { t } = useTranslation('common');
  const [range, setRange] = useState(defaultRange());
  const [expenseOpen, setExpenseOpen] = useState(false);

  const revenueQuery = useReportsRevenue(range);
  const topItemsQuery = useReportsTopItems({ ...range, limit: 5, order: 'top' });
  const bottomItemsQuery = useReportsTopItems({ ...range, limit: 5, order: 'bottom' });
  const expensesQuery = useExpenses(range);

  const totals = useMemo(() => {
    const revenue = (revenueQuery.data ?? []).reduce((sum, p) => sum + p.revenue, 0);
    const orderCount = (revenueQuery.data ?? []).reduce((sum, p) => sum + p.orderCount, 0);
    const expenses = (expensesQuery.data ?? []).reduce((sum, e) => sum + e.amount, 0);
    return { revenue, orderCount, expenses, netProfit: revenue - expenses };
  }, [revenueQuery.data, expensesQuery.data]);

  const handleExport = () => {
    downloadCsv(
      `hisobot_${range.from}_${range.to}.csv`,
      [t('orders.date'), t('reports.revenue'), t('waiters.orderCount')],
      (revenueQuery.data ?? []).map((p) => [p.date, p.revenue, p.orderCount]),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('reports.title')}</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            {t('export')}
          </Button>
          <Button onClick={() => setExpenseOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t('reports.addExpense')}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-4 p-4">
          <div className="space-y-1">
            <Label>{t('from')}</Label>
            <Input type="date" value={range.from} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>{t('to')}</Label>
            <Input type="date" value={range.to} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('reports.revenue')}</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">{formatMoney(totals.revenue)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('dashboard.expenses')}</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">{formatMoney(totals.expenses)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t('dashboard.netProfit')}</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">{formatMoney(totals.netProfit)}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('reports.revenue')}</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueQuery.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueQuery.data ?? []} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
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
                  formatter={(value: number) => [formatMoney(value), t('reports.revenue')]}
                  labelFormatter={(label: string) => formatDate(label)}
                />
                <Bar dataKey="revenue" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('reports.topItems')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {topItemsQuery.isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              (topItemsQuery.data ?? []).map((item, idx) => (
                <div key={item.menuItemId} className="flex items-center justify-between text-sm">
                  <span className="truncate">
                    {idx + 1}. {item.name}
                  </span>
                  <span className="text-muted-foreground">
                    {item.totalQty}x · {formatMoney(item.totalRevenue)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('reports.bottomItems')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {bottomItemsQuery.isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              (bottomItemsQuery.data ?? []).map((item, idx) => (
                <div key={item.menuItemId} className="flex items-center justify-between text-sm">
                  <span className="truncate">
                    {idx + 1}. {item.name}
                  </span>
                  <span className="text-muted-foreground">
                    {item.totalQty}x · {formatMoney(item.totalRevenue)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('reports.expenseVsRevenue')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('orders.date')}</TableHead>
                <TableHead>{t('reports.revenue')}</TableHead>
                <TableHead>{t('waiters.orderCount')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(revenueQuery.data ?? []).map((p) => (
                <TableRow key={p.date}>
                  <TableCell>{formatDate(p.date)}</TableCell>
                  <TableCell>{formatMoney(p.revenue)}</TableCell>
                  <TableCell>{p.orderCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddExpenseDialog open={expenseOpen} onOpenChange={setExpenseOpen} />
    </div>
  );
}
