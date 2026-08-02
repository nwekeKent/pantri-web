import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { ShoppingCartCheck01Icon } from "@hugeicons/core-free-icons";
import { ListProgressBar } from "./list-progress-bar";
import type { ListSummary, ListOrigin } from "../types";

interface ListCardProps {
  list: ListSummary;
  index: number;
  originBreakdown?: Record<ListOrigin, number>;
}

const ORIGIN_LABELS: Record<ListOrigin, string> = {
  auto: "auto",
  recipe: "recipe",
  manual: "manual",
};

const ORIGIN_STYLES: Record<ListOrigin, string> = {
  auto: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  recipe: "bg-sky-500/10 text-sky-500 border-sky-500/20",
  manual: "bg-muted/50 text-para border-border",
};

export function ListCard({ list, index, originBreakdown }: ListCardProps) {
  const isRestock = list.type === "restock";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
    >
      <Link
        to="/app/shopping-lists/$listId"
        params={{ listId: list._id }}
        className={cn(
          "group block rounded-lg border bg-card p-4",
          "transition-colors duration-200",
          isRestock
            ? "border-primary/20 hover:border-primary/40"
            : "border-border hover:border-primary/30",
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl text-lg",
                isRestock && "bg-primary/10",
              )}
            >
              <Icon icon={ShoppingCartCheck01Icon} size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{list.name}</h3>
              <p className="text-xs text-para">
                {list.itemCount} items · {list.tickedCount}/{list.itemCount} ticked
              </p>
            </div>
          </div>
          {isRestock ? (
            <span className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              Auto generated
            </span>
          ) : list.archivedAt ? (
            <span className="shrink-0 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] text-para">
              Archived
            </span>
          ) : null}
        </div>

        {/* Progress bar */}
        <ListProgressBar
          tickedCount={list.tickedCount}
          totalCount={list.itemCount}
          className="mt-3"
        />

        {/* Origin tags */}
        {originBreakdown && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(
              ["auto", "recipe", "manual"] as ListOrigin[]
            ).map(
              (origin) =>
                originBreakdown[origin] > 0 && (
                  <span
                    key={origin}
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                      ORIGIN_STYLES[origin],
                    )}
                  >
                    {originBreakdown[origin]} {ORIGIN_LABELS[origin]}
                  </span>
                ),
            )}
          </div>
        )}
      </Link>
    </motion.div>
  );
}
