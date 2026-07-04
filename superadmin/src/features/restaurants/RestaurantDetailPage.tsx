import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowLeft, Ban, CheckCircle2 } from 'lucide-react';
import { useBlockRestaurant, useRestaurant, useUnblockRestaurant } from '@/api/hooks/useRestaurants';
import { useRestaurantStats } from '@/api/hooks/useSuperadminStats';
import { StatCard } from '@/components/common/StatCard';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, formatMoney } from '@/lib/utils';
import { TariffSelect } from './TariffSelect';
import { CreateAdminDialog } from './CreateAdminDialog';

export function RestaurantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { data: restaurant, isLoading: restaurantLoading } = useRestaurant(id);
  const { data: stats, isLoading: statsLoading } = useRestaurantStats(id);
  const blockRestaurant = useBlockRestaurant();
  const unblockRestaurant = useUnblockRestaurant();

  if (restaurantLoading || !restaurant) {
    return (
      <div className="space-y-4 animate-fade-up">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  function handleToggleBlock() {
    if (!restaurant) return;
    const mutation = restaurant.status === 'ACTIVE' ? blockRestaurant : unblockRestaurant;
    mutation.mutate(restaurant.id, {
      onSuccess: () => toast.success(t('success')),
      onError: () => toast.error(t('error')),
    });
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/restaurants')} className="rounded-full">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">{restaurant.name}</h1>
        {restaurant.status === 'ACTIVE' ? (
          <Badge variant="success">{t('restaurants.active')}</Badge>
        ) : (
          <Badge variant="destructive">{t('restaurants.blocked')}</Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('restaurants.detail')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">{t('address')}</p>
            <p className="font-medium text-sm">{restaurant.address}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">{t('phone')}</p>
            <p className="font-medium text-sm">{restaurant.phone}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">{t('createdAt')}</p>
            <p className="font-medium text-sm">{formatDate(restaurant.createdAt)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">{t('restaurants.changeTariff')}</p>
            <TariffSelect restaurantId={restaurant.id} tariff={restaurant.tariff} />
          </div>
        </CardContent>
        <CardContent className="flex gap-2 pt-0">
          <Button
            variant={restaurant.status === 'ACTIVE' ? 'destructive' : 'default'}
            size="sm"
            onClick={handleToggleBlock}
            disabled={blockRestaurant.isPending || unblockRestaurant.isPending}
          >
            {restaurant.status === 'ACTIVE' ? (
              <>
                <Ban className="mr-1.5 h-4 w-4" />
                {t('restaurants.block')}
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                {t('restaurants.unblock')}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {statsLoading || !stats ? (
        <Skeleton className="h-80 w-full" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label={t('dashboard.totalOrders')} value={stats.totalOrders} />
            <StatCard label={t('dashboard.totalRevenue')} value={formatMoney(stats.totalRevenue)} />
            <StatCard label={t('restaurants.avgCheck')} value={formatMoney(stats.avgCheck)} />
            <StatCard
              label={t('restaurants.staffCounts')}
              value={`${stats.adminCount} ${t('restaurants.admins')} / ${stats.waiterCount} ${t('restaurants.waiters')}`}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t('restaurants.revenueTrend')}</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.revenueTrend} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="detailRevenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    minTickGap={24}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={56}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    tickFormatter={(v) => new Intl.NumberFormat('uz-UZ', { notation: 'compact' }).format(v)}
                  />
                  <Tooltip content={<ChartTooltip valueFormatter={formatMoney} />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name={t('dashboard.totalRevenue')}
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#detailRevenueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>{t('restaurants.admins')}</CardTitle>
          <CreateAdminDialog restaurantId={restaurant.id} />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>{t('name')}</TableHead>
                <TableHead>{t('phone')}</TableHead>
                <TableHead>{t('status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restaurant.admins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-20 text-center text-muted-foreground">
                    {t('noResults')}
                  </TableCell>
                </TableRow>
              ) : (
                restaurant.admins.map((admin, index) => (
                  <TableRow key={admin.id} className={index % 2 === 1 ? 'bg-muted/20' : ''}>
                    <TableCell className="font-medium">{admin.name}</TableCell>
                    <TableCell>{admin.phone}</TableCell>
                    <TableCell>
                      {admin.isBlocked ? (
                        <Badge variant="destructive">{t('restaurants.blocked')}</Badge>
                      ) : (
                        <Badge variant="success">{t('restaurants.active')}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
