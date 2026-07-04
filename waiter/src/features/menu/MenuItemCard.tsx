import type { MouseEvent } from 'react';
import type { MenuItem } from '@restaurant-system/api-client';
import { Plus } from 'lucide-react';
import { formatSom } from '@/lib/format';
import { tapHaptic } from '@/lib/haptics';
import { useCartStore, useQuickQuantity } from '@/stores/cart.store';
import { useTranslation } from 'react-i18next';

interface MenuItemCardProps {
  item: MenuItem;
  onOpenDetails: (item: MenuItem) => void;
}

export function MenuItemCard({ item, onOpenDetails }: MenuItemCardProps) {
  const { t } = useTranslation();
  const quantity = useQuickQuantity(item.id);
  const adjustQuickQuantity = useCartStore((s) => s.adjustQuickQuantity);

  function stop(e: MouseEvent) {
    e.stopPropagation();
  }

  return (
    <div
      className={`flex items-center gap-3 bg-white rounded-card p-3 ${item.isAvailable ? 'active:bg-gray-50' : 'opacity-50'}`}
      onClick={() => item.isAvailable && onOpenDetails(item)}
    >
      <div className="w-14 h-14 rounded-card bg-brand-100 text-brand-700 flex items-center justify-center text-xl font-bold shrink-0">
        {item.name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{item.name}</div>
        <div className="text-sm text-gray-500 tabular-nums">{formatSom(item.price)}</div>
        {!item.isAvailable && <div className="text-xs font-semibold text-red-500 mt-0.5">{t('menu.outOfStock')}</div>}
      </div>

      {item.isAvailable && (
        <div onClick={stop} className="shrink-0">
          {quantity === 0 ? (
            <button
              type="button"
              aria-label="add"
              onClick={() => {
                tapHaptic();
                adjustQuickQuantity({ id: item.id, name: item.name, price: item.price }, 1);
              }}
              className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center active:scale-90 transition-transform"
            >
              <Plus size={20} />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="minus"
                onClick={() => {
                  tapHaptic();
                  adjustQuickQuantity({ id: item.id, name: item.name, price: item.price }, -1);
                }}
                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:scale-90 transition-transform font-bold text-lg"
              >
                −
              </button>
              <span className="w-5 text-center font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="plus"
                onClick={() => {
                  tapHaptic();
                  adjustQuickQuantity({ id: item.id, name: item.name, price: item.price }, 1);
                }}
                className="w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center active:scale-90 transition-transform font-bold text-lg"
              >
                +
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
