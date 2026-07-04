import type { MenuCategory } from '@restaurant-system/api-client';
import { Chip } from '@/components/ui/Chip';

interface CategoryChipsProps {
  categories: MenuCategory[];
  activeId: string | null;
  onSelect: (categoryId: string) => void;
}

export function CategoryChips({ categories, activeId, onSelect }: CategoryChipsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-3 sticky top-14 bg-surface z-10 no-scrollbar">
      {categories.map((c) => (
        <Chip key={c.id} active={activeId === c.id} onClick={() => onSelect(c.id)}>
          {c.name}
        </Chip>
      ))}
    </div>
  );
}
