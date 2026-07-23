import { cn } from "@/lib/utils";

export function MockItem({
  name,
  meta,
  status,
  low,
  empty,
}: {
  name: string;
  meta: string;
  status: string;
  low?: boolean;
  empty?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#e5e7eb] bg-white px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{name}</p>
          <p className="mt-1 text-xs text-[#6b6b65]">{meta}</p>
        </div>
        <span
          className={cn(
            "rounded-full border px-2 py-1 text-[11px] font-medium",
            low && "border-[#d99326]/25 bg-[#d99326]/10 text-[#9c6110]",
            empty && "border-[#b84b3d]/25 bg-[#b84b3d]/10 text-[#8c3025]",
            !low && !empty &&
              "border-[#1d9e75]/25 bg-[#1d9e75]/10 text-[#137354]",
          )}
        >
          {status}
        </span>
      </div>
    </div>
  );
}
