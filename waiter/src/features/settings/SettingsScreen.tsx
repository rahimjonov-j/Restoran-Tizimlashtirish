import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth.store';
import { useConnectivityStore } from '@/stores/connectivity.store';
import { tapHaptic } from '@/lib/haptics';
import { processOutboxOnce } from '@/lib/db/outbox';

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const waiter = useAuthStore((s) => s.waiter);
  const restaurant = useAuthStore((s) => s.restaurant);
  const logout = useAuthStore((s) => s.logout);
  const devOfflineSimulation = useConnectivityStore((s) => s.devOfflineSimulation);
  const setDevOfflineSimulation = useConnectivityStore((s) => s.setDevOfflineSimulation);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <TopBar title={t('settings.title')} />

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        <Card className="p-4">
          <div className="font-bold">{waiter?.name}</div>
          <div className="text-sm text-gray-500">{restaurant?.name}</div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <span className="font-medium">{t('settings.language')}</span>
          <div className="flex gap-2">
            {(['uz', 'ru'] as const).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => {
                  tapHaptic();
                  void i18n.changeLanguage(lng);
                }}
                className={`h-10 px-4 rounded-full text-sm font-semibold ${
                  i18n.language === lng ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {lng.toUpperCase()}
              </button>
            ))}
          </div>
        </Card>

        {import.meta.env.DEV && (
          <Card className="p-4 flex items-center justify-between">
            <span className="font-medium">{t('settings.offlineSimulation')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={devOfflineSimulation}
              onClick={() => {
                tapHaptic();
                const next = !devOfflineSimulation;
                setDevOfflineSimulation(next);
                if (!next) void processOutboxOnce();
              }}
              className={`w-14 h-8 shrink-0 rounded-full p-1 transition-colors duration-200 ${
                devOfflineSimulation ? 'bg-red-500' : 'bg-gray-200'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
                  devOfflineSimulation ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </Card>
        )}

        <div className="flex flex-col gap-2 mt-2">
          <Button
            variant="secondary"
            className="!text-red-600 !border-red-200 flex items-center justify-center gap-2"
            onClick={() => {
              tapHaptic();
              logout();
              navigate('/pin', { replace: true });
            }}
          >
            <LogOut size={18} />
            {t('settings.logout')}
          </Button>
        </div>
      </div>
    </div>
  );
}
