import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { cn, slugify } from "@/lib/utils";
import { StockBar } from "./stock-bar";
import type { CategorySummary } from "../types";

interface CategoryCardProps {
  summary: CategorySummary;
  index: number;
}

const STATUS_STYLES = {
  low: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  empty: "bg-destructive/10 text-destructive border-destructive/20",
  good: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
};

export function CategoryCard({ summary, index }: CategoryCardProps) {
  const {
    category,
    items,
    remainingCount,
    totalItems,
    status,
    statusLabel,
    totalAmount,
    totalThreshold,
  } = summary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
    >
      <Link
        to="/app/$categoryId"
        params={{ categoryId: slugify(category.name) }}
        search={{ id: category._id }}
        className={cn(
          "group block h-full rounded-lg border border-border bg-card p-4",
          "transition-all duration-200  hover:shadow",
        )}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
              style={{ backgroundColor: `${category.color}15` }}
            >
              {category.emoji}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{category.name}</h3>
              <p className="text-xs text-para">{totalItems} items</p>
            </div>
          </div>
          {totalItems > 0 && (
            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                STATUS_STYLES[status],
              )}
            >
              {statusLabel}
            </span>
          )}
        </div>

        {/* Item chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {items.map((item) => (
            <span
              key={item._id}
              className="inline-flex items-center gap-1 rounded-lg bg-background/60 px-2 py-1 text-xs text-foreground"
            >
              {item.name}{" "}
              <span className="text-para">
                {item.amount}
                {item.unit ? ` ${item.unit}` : ""}
              </span>
            </span>
          ))}
          {remainingCount > 0 && (
            <span className="text-xs text-para">+{remainingCount}</span>
          )}
        </div>

        {/* Stock bar */}
        {totalItems > 0 && (
          <StockBar
            amount={totalAmount}
            threshold={totalThreshold}
            className="mt-3"
          />
        )}
      </Link>
    </motion.div>
  );
}
