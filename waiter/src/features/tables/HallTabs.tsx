import type { Hall } from '@restaurant-system/api-client';
import { tapHaptic } from '@/lib/haptics';

interface HallTabsProps {
  halls: Hall[];
  activeId: string | null;
  onSelect: (hallId: string) => void;
}

export function HallTabs({ halls, activeId, onSelect }: HallTabsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-3 sticky top-0 bg-surface z-10 no-scrollbar">
      {halls.map((h) => (
        <button
          key={h.id}
          type="button"
          onClick={() => {
            tapHaptic();
            onSelect(h.id);
          }}
          className={`h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap active:scale-95 transition-transform ${
            activeId === h.id ? 'bg-brand text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          {h.name}
        </button>
      ))}
    </div>
  );
}
