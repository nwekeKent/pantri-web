import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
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

const LIST_EMOJI: Record<string, string> = {
  "monthly-1": "🔄",
  "custom-1": "🔥",
  "custom-2": "🦃",
  "custom-3": "🏖️",
};

export function ListCard({ list, index, originBreakdown }: ListCardProps) {
  const isMonthly = list.type === "monthly";
  const emoji = LIST_EMOJI[list.id] ?? "📋";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
    >
      <Link
        to="/app/shopping-lists/$listId"
        params={{ listId: list.id }}
        className={cn(
          "group block rounded-2xl border bg-card p-4",
          "transition-all duration-200 active:scale-[0.98]",
          isMonthly
            ? "border-primary/20 hover:border-primary/40 hover:shadow-lg"
            : "border-border hover:border-primary/30 hover:shadow-lg",
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl text-lg",
                isMonthly && "bg-primary/10",
              )}
            >
              {emoji}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{list.name}</h3>
              <p className="text-xs text-para">
                {list.itemCount} items · {list.tickedCount}/{list.itemCount} ticked
              </p>
            </div>
          </div>
          {list.archivedAt && (
            <span className="shrink-0 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] text-para">
              Archived
            </span>
          )}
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
