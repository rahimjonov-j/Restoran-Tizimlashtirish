import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ImageOff } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useCategories } from '@/api/hooks/useCategories';
import { useMenuItems, useToggleMenuAvailability, useDeleteMenuItem } from '@/api/hooks/useMenu';
import { useStations } from '@/api/hooks/useStations';
import { MenuItemFormDialog } from '@/features/menu/MenuItemFormDialog';
import { formatMoney } from '@/lib/utils';
import type { MenuItem } from '@/api/types';

const ALL_TAB = '__all__';
const EMPTY_ITEMS: MenuItem[] = [];

export function MenuPage() {
  const { t } = useTranslation('common');
  const categoriesQuery = useCategories();
  const stationsQuery = useStations();
  const menuQuery = useMenuItems();
  const toggleMutation = useToggleMenuAvailability();
  const deleteMutation = useDeleteMenuItem();

  const [activeTab, setActiveTab] = useState(ALL_TAB);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const categories = categoriesQuery.data ?? [];
  const stations = stationsQuery.data ?? [];
  const items = menuQuery.data ?? EMPTY_ITEMS;

  const filteredItems = useMemo(
    () => (activeTab === ALL_TAB ? items : items.filter((item) => item.categoryId === activeTab)),
    [items, activeTab],
  );

  const openCreateDialog = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const openEditDialog = (item: MenuItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleToggle = (item: MenuItem, next: boolean) => {
    toggleMutation.mutate({ id: item.id, isAvailable: next });
  };

  const handleDelete = async (item: MenuItem) => {
    try {
      await deleteMutation.mutateAsync(item.id);
      toast.success(t('success'));
    } catch {
      toast.error(t('error'));
    }
  };

  const isLoading = categoriesQuery.isLoading || menuQuery.isLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('menu.title')}</h1>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          {t('menu.addItem')}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value={ALL_TAB}>{t('all')}</TabsTrigger>
          {categories.map((c) => (
            <TabsTrigger key={c.id} value={c.id}>
              {c.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">{t('noResults')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className={!item.isAvailable ? 'opacity-70' : undefined}>
              <div className="flex h-32 items-center justify-center overflow-hidden rounded-t-lg bg-muted">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <ImageOff className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEditDialog(item)}
                    className="truncate text-left text-sm font-semibold hover:underline"
                  >
                    {item.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    aria-label={t('delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {item.category.name} · {item.station.name}
                </p>
                <p className="text-base font-bold text-primary">{formatMoney(item.price)}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-muted-foreground">
                    {item.isAvailable ? t('menu.available') : t('menu.stopList')}
                  </span>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.isAvailable}
                      onCheckedChange={(next) => handleToggle(item, next)}
                      aria-label={t('menu.stopList')}
                    />
                    <button
                      type="button"
                      onClick={() => openEditDialog(item)}
                      className="text-muted-foreground hover:text-foreground"
                      aria-label={t('edit')}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <MenuItemFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editingItem}
        categories={categories}
        stations={stations}
      />
    </div>
  );
}
