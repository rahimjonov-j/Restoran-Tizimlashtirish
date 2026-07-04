import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/stores/auth.store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Shield, Smartphone, User } from 'lucide-react';

export function SettingsPage() {
  const { t } = useTranslation('common');
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-6 animate-fade-up">
      <h1 className="text-2xl font-semibold tracking-tight">{t('settings.title')}</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 text-primary">
                <User className="h-4.5 w-4.5" />
              </div>
              <CardTitle>{t('settings.profile')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex items-center gap-3 rounded-xl bg-muted/30 px-4 py-3">
              <Shield className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">{t('name')}</p>
                <p className="font-medium text-sm">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-muted/30 px-4 py-3">
              <Smartphone className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">{t('phone')}</p>
                <p className="font-medium text-sm">{user?.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-muted/30 px-4 py-3">
              <Shield className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">{t('settings.role')}</p>
                <p className="font-medium text-sm">{user?.role}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 text-primary">
                <span className="text-sm font-bold uppercase">A</span>
              </div>
              <CardTitle>{t('language')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <LanguageSwitcher variant="full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
