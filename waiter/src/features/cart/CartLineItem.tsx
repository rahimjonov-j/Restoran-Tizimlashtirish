import { motion, useAnimation } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { CartLine } from '@/stores/cart.store';
import { useCartStore } from '@/stores/cart.store';
import { Stepper } from '@/components/ui/Stepper';
import { formatSom } from '@/lib/format';
import { useTranslation } from 'react-i18next';

const SWIPE_THRESHOLD = -80;

export function CartLineItem({ line }: { line: CartLine }) {
  const { t } = useTranslation();
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const controls = useAnimation();

  return (
    <div className="relative overflow-hidden rounded-card">
      <div className="absolute inset-y-0 right-0 w-20 bg-red-500 flex items-center justify-center">
        <Trash2 size={20} className="text-white" />
      </div>
      <motion.div
        drag="x"
        dragConstraints={{ left: -80, right: 0 }}
        dragElastic={0.15}
        animate={controls}
        onDragEnd={(_, info) => {
          if (info.offset.x < SWIPE_THRESHOLD) {
            void controls.start({ x: -400, opacity: 0, transition: { duration: 0.2 } }).then(() => removeLine(line.localId));
          } else {
            void controls.start({ x: 0 });
          }
        }}
        className="bg-white rounded-card p-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-semibold truncate">{line.menuItemName}</div>
            {(line.note || line.quickNotes.length > 0) && (
              <div className="text-sm text-gray-500 mt-0.5">
                {[...line.quickNotes.map((tag) => t(`menu.quickNotes.${tag}`)), line.note].filter(Boolean).join(', ')}
              </div>
            )}
            <div className="text-sm font-semibold tabular-nums text-gray-700 mt-1">{formatSom(line.unitPrice * line.quantity)}</div>
          </div>
          <Stepper quantity={line.quantity} onChange={(q) => updateQuantity(line.localId, q)} min={0} />
        </div>
      </motion.div>
    </div>
  );
}
