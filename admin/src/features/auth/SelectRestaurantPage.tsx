import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Building2 } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useSelectRestaurant } from '@/api/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function SelectRestaurantPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const phase = useAuthStore((s) => s.phase);
  const restaurantOptions = useAuthStore((s) => s.restaurantOptions);
  const setSelectRestaurantResult = useAuthStore((s) => s.setSelectRestaurantResult);
  const selectRestaurantMutation = useSelectRestaurant();

  if (phase === 'ANONYMOUS') {
    return <Navigate to="/login" replace />;
  }

  const handleSelect = async (restaurantId: string) => {
    try {
      const result = await selectRestaurantMutation.mutateAsync(restaurantId);
      setSelectRestaurantResult(result);
      navigate('/', { replace: true });
    } catch {
      toast.error(t('error'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-center text-xl">{t('auth.selectRestaurantTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {restaurantOptions.length === 0 && (
            <p className="text-center text-sm text-muted-foreground">{t('noResults')}</p>
          )}
          {restaurantOptions.map((option) => {
            const blocked = option.status === 'BLOCKED';
            return (
              <div
                key={option.id}
                className="flex items-center justify-between gap-3 rounded-md border p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Building2 className="h-5 w-5 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{option.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{option.address}</p>
                    {blocked && (
                      <p className="mt-0.5 text-xs text-destructive">{t('auth.restaurantBlockedNote')}</p>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={blocked ? 'destructive' : 'success'}>{option.status}</Badge>
                  <Button size="sm" disabled={blocked} onClick={() => handleSelect(option.id)}>
                    {t('auth.selectRestaurantButton')}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
