import { Minus, Plus } from 'lucide-react';
import { tapHaptic } from '@/lib/haptics';

interface StepperProps {
  quantity: number;
  onChange: (next: number) => void;
  min?: number;
}

export function Stepper({ quantity, onChange, min = 0 }: StepperProps) {
  function step(delta: number) {
    tapHaptic();
    onChange(Math.max(min, quantity + delta));
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="minus"
        onClick={() => step(-1)}
        className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center active:scale-90 transition-transform"
      >
        <Minus size={18} />
      </button>
      <span className="w-6 text-center text-lg font-bold tabular-nums">{quantity}</span>
      <button
        type="button"
        aria-label="plus"
        onClick={() => step(1)}
        className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center active:scale-90 transition-transform"
      >
        <Plus size={18} />
      </button>
    </div>
  );
}
