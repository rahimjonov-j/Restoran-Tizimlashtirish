import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useChangeTariff } from '@/api/hooks/useRestaurants';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TARIFF_OPTIONS = ['basic', 'standard', 'premium', 'enterprise'];

export function TariffSelect({ restaurantId, tariff }: { restaurantId: string; tariff: string }) {
  const { t } = useTranslation('common');
  const changeTariff = useChangeTariff(restaurantId);

  const options = TARIFF_OPTIONS.includes(tariff) ? TARIFF_OPTIONS : [tariff, ...TARIFF_OPTIONS];

  function handleChange(value: string) {
    if (value === tariff) return;
    changeTariff.mutate(value, {
      onSuccess: () => toast.success(t('success')),
      onError: () => toast.error(t('error')),
    });
  }

  return (
    <Select value={tariff} onValueChange={handleChange} disabled={changeTariff.isPending}>
      <SelectTrigger className="w-40">
        <SelectValue placeholder={t('restaurants.tariff')} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt} value={opt}>
            {opt}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
