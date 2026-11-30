import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type LandingAssetSkeletonProps = {
  label: string;
  detail?: string;
  variant?: "hero" | "screen" | "sheet";
  lightSrc?: string;
  darkSrc?: string;
  imageClassName?: string;
  className?: string;
};

export function LandingAssetSkeleton({
  label,
  detail = "Product asset placeholder",
  variant = "screen",
  lightSrc,
  darkSrc,
  imageClassName,
  className,
}: LandingAssetSkeletonProps) {
  const { resolvedTheme } = useTheme();
  const imageSrc = resolvedTheme === "dark" ? darkSrc : lightSrc;

  if (imageSrc) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-background",
          variant === "hero"
            ? "w-full overflow-hidden"
            : "min-h-[320px] lg:min-h-[420px]",
          className,
        )}
        aria-label={detail}
      >
        <img
          src={imageSrc}
          alt={label}
          // Screens are 780×1688 phone screenshots; matching the ratio
          // reserves the right space before the image loads.
          width={variant === "hero" ? 1920 : 780}
          height={variant === "hero" ? 1080 : 1688}
          loading={variant === "hero" ? "eager" : "lazy"}
          {...(variant === "hero" ? { fetchPriority: "high" } : {})}
          className={cn(
            "block object-contain",
            variant === "hero"
              ? "h-auto w-full"
              : "landing-screen h-auto w-full max-w-[425px]",
            imageClassName,
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "landing-asset-skeleton overflow-hidden rounded-lg border border-border bg-card p-3 shadow-sm",
        variant === "hero" && "p-4 sm:p-6",
        className,
      )}
      aria-label={`${label}: ${detail}`}
    >
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-md bg-background",
          variant === "hero" ? "min-h-[280px] p-2 sm:min-h-[420px]" : "min-h-[320px] p-3 sm:min-h-[420px]",
        )}
      >
        <div className="w-full p-3 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-7 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-8 w-2/5" />
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Skeleton className="h-20 rounded-md" />
            <Skeleton className="h-20 rounded-md" />
          </div>
          <div className="mt-3 grid gap-2">
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-10 rounded-md" />
            {variant !== "sheet" ? <Skeleton className="h-10 rounded-md" /> : null}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 px-1 pt-3">
        <div>
          <p className="font-heading text-sm font-medium text-foreground">{label}</p>
          <p className="mt-1 text-xs text-para">{detail}</p>
        </div>
        {!imageSrc ? (
          <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-para">
            Asset pending
          </span>
        ) : null}
      </div>
    </div>
  );
}
