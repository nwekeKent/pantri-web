import { cn } from "@/lib/utils";

export function FrameMarker({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute size-3 text-[#1d9e75]",
        className,
      )}
    >
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
    </span>
  );
}
