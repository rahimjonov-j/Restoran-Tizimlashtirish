import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getMenu, type MenuItem } from '@restaurant-system/api-client';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { TopBar } from '@/components/layout/TopBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { CategoryChips } from './CategoryChips';
import { MenuItemCard } from './MenuItemCard';
import { MenuItemBottomSheet } from './MenuItemBottomSheet';
import { SearchOverlay } from './SearchOverlay';
import { CartBar } from '@/features/cart/CartBar';
import { tapHaptic } from '@/lib/haptics';

export function MenuScreen() {
  const { t } = useTranslation();
  const { tableId } = useParams<{ tableId: string }>();
  const restaurant = useAuthStore((s) => s.restaurant);
  const tableNumber = useCartStore((s) => s.tableNumber);

  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [detailsItem, setDetailsItem] = useState<MenuItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['menu', restaurant?.id],
    queryFn: () => getMenu(restaurant!.id),
    enabled: !!restaurant,
  });

  useEffect(() => {
    if (data?.categories.length && !activeCategoryId) setActiveCategoryId(data.categories[0].id);
  }, [data, activeCategoryId]);

  const visibleItems = data?.items.filter((i) => i.categoryId === activeCategoryId) ?? [];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <TopBar
        title={t('tables.tableNumber', { number: tableNumber ?? tableId })}
        right={
          <button
            aria-label="search"
            className="w-12 h-12 flex items-center justify-center active:scale-90 transition-transform"
            onClick={() => {
              tapHaptic();
              setSearchOpen(true);
            }}
          >
            <Search size={20} />
          </button>
        }
      />

      {data && <CategoryChips categories={data.categories} activeId={activeCategoryId} onSelect={setActiveCategoryId} />}

      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-2">
        {isLoading && Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        {visibleItems.map((item) => (
          <MenuItemCard key={item.id} item={item} onOpenDetails={setDetailsItem} />
        ))}
      </div>

      <CartBar />

      <MenuItemBottomSheet item={detailsItem} onClose={() => setDetailsItem(null)} />

      {searchOpen && data && (
        <SearchOverlay
          items={data.items}
          onClose={() => setSearchOpen(false)}
          onOpenDetails={(item) => {
            setSearchOpen(false);
            setDetailsItem(item);
          }}
        />
      )}
    </div>
  );
}
