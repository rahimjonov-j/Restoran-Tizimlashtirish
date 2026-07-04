import { useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { MenuItem } from '@restaurant-system/api-client';
import { MenuItemCard } from './MenuItemCard';

interface SearchOverlayProps {
  items: MenuItem[];
  onClose: () => void;
  onOpenDetails: (item: MenuItem) => void;
}

export function SearchOverlay({ items, onClose, onOpenDetails }: SearchOverlayProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const filtered = query.trim()
    ? items.filter((i) => i.name.toLowerCase().includes(query.trim().toLowerCase()))
    : items;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-surface app-shell mx-auto flex flex-col"
    >
      <div className="flex items-center gap-2 p-4 safe-top">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('menu.searchPlaceholder')}
          className="flex-1 h-12 px-4 rounded-card border border-gray-200 text-base bg-white"
        />
        <button
          type="button"
          aria-label="close"
          onClick={onClose}
          className="w-12 h-12 flex items-center justify-center active:scale-90 transition-transform"
        >
          <X size={22} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-6 flex flex-col gap-2">
        {filtered.map((item) => (
          <MenuItemCard key={item.id} item={item} onOpenDetails={onOpenDetails} />
        ))}
      </div>
    </motion.div>,
    document.body,
  );
}
