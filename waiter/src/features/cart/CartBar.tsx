import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useCartStore, cartTotal } from '@/stores/cart.store';
import { formatSom } from '@/lib/format';
import { tapHaptic } from '@/lib/haptics';

export function CartBar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lines = useCartStore((s) => s.lines);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  if (itemCount === 0) return null;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      onClick={() => {
        tapHaptic();
        navigate('/cart');
      }}
      className="sticky bottom-0 left-0 right-0 mx-3 mb-3 bg-brand text-white rounded-card h-14 px-5 flex items-center justify-between active:scale-95 transition-transform shadow-lg safe-bottom"
    >
      <span className="font-semibold">{t('cart.itemsCount', { count: itemCount })}</span>
      <span className="font-bold tabular-nums">{formatSom(cartTotal(lines))}</span>
      <span className="font-semibold underline">{t('cart.viewCart')}</span>
    </motion.button>
  );
}
