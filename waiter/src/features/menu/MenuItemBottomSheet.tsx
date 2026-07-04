import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { MenuItem, QuickNoteTag } from '@restaurant-system/api-client';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Stepper } from '@/components/ui/Stepper';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { formatSom } from '@/lib/format';
import { useCartStore } from '@/stores/cart.store';
import { showSnackbar } from '@/components/ui/Snackbar';

const QUICK_NOTE_TAGS: QuickNoteTag[] = ['NO_ONION', 'SPICY', 'NOT_SPICY', 'SEPARATE_DISH'];

interface MenuItemBottomSheetProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function MenuItemBottomSheet({ item, onClose }: MenuItemBottomSheetProps) {
  const { t } = useTranslation();
  const addLine = useCartStore((s) => s.addLine);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [selectedTags, setSelectedTags] = useState<QuickNoteTag[]>([]);

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setNote('');
      setSelectedTags([]);
    }
  }, [item]);

  function toggleTag(tag: QuickNoteTag) {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  }

  function addToCart() {
    if (!item) return;
    addLine({
      menuItemId: item.id,
      menuItemName: item.name,
      unitPrice: item.price,
      quantity,
      note: note.trim() || null,
      quickNotes: selectedTags,
    });
    showSnackbar(`${item.name} — ${t('cart.title').toLowerCase()}`);
    onClose();
  }

  return (
    <BottomSheet open={!!item} onClose={onClose}>
      {item && (
        <div className="p-5 pb-8">
          <div className="w-full h-40 rounded-card bg-brand-100 text-brand-700 flex items-center justify-center text-5xl font-bold mb-4">
            {item.name.charAt(0)}
          </div>
          <h2 className="text-xl font-bold">{item.name}</h2>
          <p className="text-gray-500 mt-1">{item.description}</p>
          <div className="text-lg font-bold tabular-nums mt-2">{formatSom(item.price)}</div>

          <div className="flex flex-wrap gap-2 mt-4">
            {QUICK_NOTE_TAGS.map((tag) => (
              <Chip key={tag} active={selectedTags.includes(tag)} onClick={() => toggleTag(tag)}>
                {t(`menu.quickNotes.${tag}`)}
              </Chip>
            ))}
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('menu.notePlaceholder')}
            rows={2}
            className="w-full mt-4 p-3 rounded-card border border-gray-200 text-base resize-none"
          />

          <div className="flex items-center justify-between mt-5">
            <Stepper quantity={quantity} onChange={setQuantity} min={1} />
            <Button size="large" className="flex-1 ml-4" onClick={addToCart}>
              {t('menu.addToCart')} · {formatSom(item.price * quantity)}
            </Button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
