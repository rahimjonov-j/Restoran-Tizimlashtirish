import type { ReactNode } from 'react';
import { tapHaptic } from '@/lib/haptics';

interface ChipProps {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      onClick={() => {
        tapHaptic();
        onClick?.();
      }}
      className={`h-9 px-4 rounded-full text-sm font-medium whitespace-nowrap active:scale-95 transition-transform ${
        active ? 'bg-brand text-white' : 'bg-white text-gray-600 border border-gray-200'
      }`}
    >
      {children}
    </button>
  );
}
