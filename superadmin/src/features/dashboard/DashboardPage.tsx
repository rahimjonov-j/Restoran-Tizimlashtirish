import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, CircleSlash, ShoppingCart, Wallet } from 'lucide-react';
import { useSuperadminStats } from '@/api/hooks/useSuperadminStats';
import { StatCard } from '@/components/common/StatCard';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/lib/utils';

function compactMoney(n: number) {
  return new Intl.NumberFormat('uz-UZ', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

export function DashboardPage() {
  const { t } = useTranslation('common');
  const { data, isLoading } = useSuperadminStats();

  if (isLoading || !data) {
    return (
      <div className="space-y-6 animate-fade-up">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{t('nav.dashboard')}</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label={t('dashboard.totalRestaurants')}
          value={data.totalRestaurants}
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          label={t('dashboard.activeRestaurants')}
          value={data.activeRestaurants}
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          label={t('dashboard.blockedRestaurants')}
          value={data.blockedRestaurants}
          icon={<CircleSlash className="h-5 w-5" />}
        />
        <StatCard
          label={t('dashboard.totalRevenue')}
          value={formatMoney(data.totalRevenue)}
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label={t('dashboard.totalOrders')}
          value={data.totalOrders}
          icon={<ShoppingCart className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.monthlyRevenue')}</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyRevenue} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={compactMoney}
                />
                <Tooltip content={<ChartTooltip valueFormatter={formatMoney} />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={t('dashboard.totalRevenue')}
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#revenueFill)"
                  dot={{ r: 3, fill: 'hsl(var(--primary))', strokeWidth: 2, stroke: 'hsl(var(--card))' }}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: 'hsl(var(--card))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.restaurantComparison')}</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.perRestaurantComparison} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={compactMoney}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      valueFormatter={(v) => formatMoney(v)}
                    />
                  }
                />
                <Bar
                  dataKey="revenue"
                  name={t('dashboard.totalRevenue')}
                  fill="hsl(var(--primary))"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
