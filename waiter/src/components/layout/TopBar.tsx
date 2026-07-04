import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { tapHaptic } from '@/lib/haptics';

interface TopBarProps {
  title: ReactNode;
  /** Custom back handler. Omit to just go back one entry in history (the default, used by most screens). */
  onBack?: () => void;
  /** Explicitly hide the back button (e.g. a screen that's a navigation root). */
  hideBack?: boolean;
  right?: ReactNode;
}

export function TopBar({ title, onBack, hideBack, right }: TopBarProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
      <div className="h-14 flex items-center px-2">
        {!hideBack ? (
          <button
            aria-label="back"
            className="w-12 h-12 flex items-center justify-center active:scale-90 transition-transform"
            onClick={() => {
              tapHaptic();
              if (onBack) onBack();
              else navigate(-1);
            }}
          >
            <ChevronLeft size={24} />
          </button>
        ) : (
          <div className="w-12" />
        )}
        <div className="flex-1 text-center font-bold text-lg truncate px-1">{title}</div>
        <div className="w-12 flex items-center justify-center">{right}</div>
      </div>
    </header>
  );
}
