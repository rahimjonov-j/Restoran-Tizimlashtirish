import { useTranslation } from 'react-i18next';
import { useMonitoring } from '@/api/hooks/useMonitoring';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatDateTime } from '@/lib/utils';

export function MonitoringPage() {
  const { t } = useTranslation('common');
  const { data, isLoading } = useMonitoring();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t('monitoring.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('monitoring.description')}</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((heartbeat) => (
            <Card key={heartbeat.restaurantId}>
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div className="space-y-1">
                  <p className="font-medium">{heartbeat.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t('monitoring.lastSync')}: {formatDateTime(heartbeat.lastHeartbeat)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      'h-2.5 w-2.5 rounded-full',
                      heartbeat.isOnline ? 'bg-emerald-500' : 'bg-muted-foreground/50',
                    )}
                  />
                  <span className={cn('text-xs font-medium', heartbeat.isOnline ? 'text-emerald-600' : 'text-muted-foreground')}>
                    {heartbeat.isOnline ? t('monitoring.online') : t('monitoring.offline')}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
