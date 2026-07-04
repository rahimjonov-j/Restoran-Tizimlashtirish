import { Delete } from 'lucide-react';
import { tapHaptic } from '@/lib/haptics';

interface KeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  disabled?: boolean;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'];

export function Keypad({ onDigit, onBackspace, disabled }: KeypadProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {KEYS.map((key, idx) => {
        if (key === '') return <div key={idx} />;
        if (key === 'back') {
          return (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              aria-label="backspace"
              onClick={() => {
                tapHaptic();
                onBackspace();
              }}
              className="h-16 rounded-card bg-gray-100 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40"
            >
              <Delete size={22} />
            </button>
          );
        }
        return (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => {
              tapHaptic();
              onDigit(key);
            }}
            className="h-16 rounded-card bg-white shadow-sm text-2xl font-bold text-gray-800 active:scale-95 active:bg-gray-100 transition-transform disabled:opacity-40"
          >
            {key}
          </button>
        );
      })}
    </div>
  );
}
