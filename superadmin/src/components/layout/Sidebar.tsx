import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, LayoutDashboard, Radio, Settings, Store } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const NAV_ITEMS = [
  { to: '/', end: true, icon: LayoutDashboard, labelKey: 'nav.dashboard' },
  { to: '/restaurants', end: false, icon: Store, labelKey: 'nav.restaurants' },
  { to: '/monitoring', end: false, icon: Radio, labelKey: 'nav.monitoring' },
  { to: '/settings', end: false, icon: Settings, labelKey: 'nav.settings' },
] as const;

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { t } = useTranslation('common');

  return (
    <aside
      className={cn(
        'flex h-full flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <div className="flex h-14 items-center border-b border-white/5 px-3">
        {!collapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              S
            </div>
            <span className="truncate text-sm font-semibold tracking-tight">{t('appName')}</span>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            S
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'ml-auto h-7 w-7 shrink-0 text-sidebar-foreground/50 hover:bg-white/10 hover:text-sidebar-foreground',
            collapsed && 'mx-auto ml-0',
          )}
          onClick={onToggle}
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className={cn('h-3.5 w-3.5 transition-transform duration-300', collapsed && 'rotate-180')} />
        </Button>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary/15 text-primary-foreground'
                  : 'text-sidebar-foreground/60 hover:bg-white/5 hover:text-sidebar-foreground/90',
                collapsed && 'justify-center px-2',
              )
            }
            title={collapsed ? t(item.labelKey) : undefined}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary" />
                )}
                <item.icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform duration-200',
                    isActive && 'scale-110',
                  )}
                />
                {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
