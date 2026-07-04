import { cn } from "@/lib/utils";

interface ListGroupHeaderProps {
  label: string;
  itemCount: number;
  tickedCount: number;
}

export function ListGroupHeader({
  label,
  itemCount,
  tickedCount,
}: ListGroupHeaderProps) {
  const allTicked = itemCount > 0 && tickedCount === itemCount;

  return (
    <div className="sticky top-0 z-10 py-2 bg-background/80 backdrop-blur-sm">
      <h3
        className={cn(
          "text-xs font-medium uppercase tracking-wider",
          allTicked ? "text-primary" : "text-para",
        )}
      >
        {label} · {tickedCount}/{itemCount}
        {allTicked && " ✓"}
      </h3>
    </div>
  );
}
