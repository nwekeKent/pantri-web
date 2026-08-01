import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type LandingAssetSkeletonProps = {
  label: string;
  detail?: string;
  variant?: "hero" | "screen" | "sheet";
  className?: string;
};

export function LandingAssetSkeleton({
  label,
  detail = "Product asset placeholder",
  variant = "screen",
  className,
}: LandingAssetSkeletonProps) {
  return (
    <div
      className={cn(
        "landing-asset-skeleton relative overflow-hidden rounded-lg border border-border p-3 shadow-sm",
        variant === "hero" && "p-4 sm:p-6",
        className,
      )}
      aria-label={`${label}: ${detail}`}
    >
      <div className="rounded-md border border-border bg-background p-3 sm:p-4">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-7 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-8 w-2/5" />
        <div
          className={cn(
            "mt-5 grid gap-2",
            variant === "hero" ? "sm:grid-cols-3" : "sm:grid-cols-2",
          )}
        >
          <Skeleton className="h-20 rounded-md" />
          <Skeleton className="h-20 rounded-md" />
          {variant === "hero" ? <Skeleton className="h-20 rounded-md" /> : null}
        </div>
        <div className="mt-3 grid gap-2">
          <Skeleton className="h-10 rounded-md" />
          <Skeleton className="h-10 rounded-md" />
          {variant !== "sheet" ? <Skeleton className="h-10 rounded-md" /> : null}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-card via-card/90 to-transparent px-4 pb-4 pt-10 sm:px-6">
        <div>
          <p className="font-heading text-sm font-medium text-foreground">{label}</p>
          <p className="mt-1 text-xs text-para">{detail}</p>
        </div>
        <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-para">
          Asset pending
        </span>
      </div>
    </div>
  );
}
