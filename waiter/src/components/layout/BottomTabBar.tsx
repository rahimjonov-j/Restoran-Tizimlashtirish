import { NavLink } from 'react-router-dom';
import { LayoutGrid, ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { tapHaptic } from '@/lib/haptics';

export function BottomTabBar() {
  const { t } = useTranslation();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex-1 flex flex-col items-center justify-center gap-1 h-16 active:scale-95 transition-transform ${
      isActive ? 'text-brand' : 'text-gray-400'
    }`;

  return (
    <nav className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex safe-bottom z-30">
      <NavLink to="/" end className={linkClass} onClick={() => tapHaptic()}>
        <LayoutGrid size={22} />
        <span className="text-xs font-medium">{t('tables.tablesTab')}</span>
      </NavLink>
      <NavLink to="/orders" className={linkClass} onClick={() => tapHaptic()}>
        <ClipboardList size={22} />
        <span className="text-xs font-medium">{t('tables.myOrdersTab')}</span>
      </NavLink>
    </nav>
  );
}
