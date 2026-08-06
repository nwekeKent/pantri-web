import { cn } from "@/lib/utils";

interface ListProgressBarProps {
  tickedCount: number;
  totalCount: number;
  className?: string;
}

export function ListProgressBar({
  tickedCount,
  totalCount,
  className,
}: ListProgressBarProps) {
  const ratio = totalCount > 0 ? tickedCount / totalCount : 0;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 flex-1 rounded-full bg-muted/90 overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <span className="text-[11px] font-medium text-para tabular-nums">
        {Math.round(ratio * 100)}%
      </span>
    </div>
  );
}
