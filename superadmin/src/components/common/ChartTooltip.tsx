import type { TooltipProps } from 'recharts';
import { formatMoney } from '@/lib/utils';

interface ChartTooltipProps extends TooltipProps<number, string> {
  labelFormatter?: (label: string) => string;
  valueFormatter?: (value: number) => string;
}

export function ChartTooltip({ active, payload, label, labelFormatter, valueFormatter }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
      <div className="mb-1 font-medium text-popover-foreground">
        {labelFormatter ? labelFormatter(String(label)) : label}
      </div>
      <div className="space-y-0.5">
        {payload.map((entry) => (
          <div key={entry.dataKey as string} className="flex items-center gap-2 text-muted-foreground">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span>{entry.name}:</span>
            <span className="font-medium text-popover-foreground">
              {valueFormatter ? valueFormatter(entry.value as number) : formatMoney(entry.value as number)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
