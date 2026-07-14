import { cn } from "@/lib/utils";
import type { HouseholdRole } from "../types";

const ROLE_STYLES: Record<HouseholdRole, string> = {
  owner: "border-primary/20 bg-primary/10 text-primary",
  editor: "border-sky-500/20 bg-sky-500/10 text-sky-500",
  viewer: "border-border bg-muted/50 text-para",
};

export function RoleBadge({ role }: { role: HouseholdRole }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize",
        ROLE_STYLES[role],
      )}
    >
      {role}
    </span>
  );
}
