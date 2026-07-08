import { cn } from "@/lib/utils";

interface StockBarProps {
  amount: number;
  threshold: number;
  className?: string;
}

export function StockBar({ amount, threshold, className }: StockBarProps) {
  const ratio = threshold > 0
    ? Math.min(amount / (threshold * 2), 1)
    : (amount > 0 ? 1 : 0);
  const isLow = amount <= threshold;
  const isCritical = amount <= threshold * 0.5;

  return (
    <div
      className={cn(
        "h-1 w-full rounded-full bg-background/30 overflow-hidden",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500",
          isCritical
            ? "bg-destructive"
            : isLow
              ? "bg-amber-500"
              : "bg-emerald-500",
        )}
        style={{ width: `${ratio * 100}%` }}
      />
    </div>
  );
}
