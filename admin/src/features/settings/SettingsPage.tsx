import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { useAuthStore } from '@/stores/auth.store';

export function SettingsPage() {
  const { t } = useTranslation('common');
  const user = useAuthStore((s) => s.user);
  const restaurant = useAuthStore((s) => s.restaurant);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('settings.title')}</h1>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{t('settings.profile')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label className="text-muted-foreground">{t('name')}</Label>
            <p className="text-sm font-medium">{user?.name ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-muted-foreground">{t('phone')}</Label>
            <p className="text-sm font-medium">{user?.phone ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-muted-foreground">{t('status')}</Label>
            <p className="text-sm font-medium">{user?.role ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-muted-foreground">{t('settings.restaurantName')}</Label>
            <p className="text-sm font-medium">{restaurant?.name ?? '—'}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{t('language')}</CardTitle>
        </CardHeader>
        <CardContent>
          <LanguageSwitcher />
        </CardContent>
      </Card>
    </div>
  );
}
