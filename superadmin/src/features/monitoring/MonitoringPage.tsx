import { useTranslation } from 'react-i18next';
import { useMonitoring } from '@/api/hooks/useMonitoring';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatDateTime } from '@/lib/utils';

export function MonitoringPage() {
  const { t } = useTranslation('common');
  const { data, isLoading } = useMonitoring();

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t('monitoring.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('monitoring.description')}</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {data?.map((heartbeat) => (
            <Card key={heartbeat.restaurantId} className={cn(heartbeat.isOnline ? 'border-l-4 border-l-emerald-500' : 'border-l-4 border-l-muted-foreground/30')}>
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div className="space-y-1.5">
                  <p className="font-medium">{heartbeat.name}</p>
                  <p className="text-xs text-muted-foreground/70">
                    {t('monitoring.lastSync')}: {formatDateTime(heartbeat.lastHeartbeat)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="relative flex h-3 w-3">
                    <span
                      className={cn(
                        'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                        heartbeat.isOnline ? 'bg-emerald-400' : 'hidden',
                      )}
                    />
                    <span
                      className={cn(
                        'relative inline-flex h-3 w-3 rounded-full',
                        heartbeat.isOnline ? 'bg-emerald-500' : 'bg-muted-foreground/50',
                      )}
                    />
                  </span>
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
