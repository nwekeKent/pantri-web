import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { StockBar } from "./stock-bar";
import type { PantryCategory, PantryItem } from "../types";

interface CategoryCardProps {
  category: PantryCategory;
  index: number;
  items: PantryItem[];
}

function getCategoryStatus(items: PantryItem[]) {
  let lowCount = 0;
  let expiringCount = 0;
  let emptyCount = 0;
  const now = Date.now();
  const threeDaysFromNow = now + 3 * 24 * 60 * 60 * 1000;

  for (const item of items) {
    if (item.amount === 0) emptyCount++;
    else if (item.expiryDate && item.expiryDate <= threeDaysFromNow) {
      expiringCount++;
    } else if (item.amount <= item.threshold) {
      lowCount++;
    }
  }

  if (expiringCount > 0) {
    return { label: `${expiringCount} expiring`, variant: "expiring" as const };
  }
  if (emptyCount > 0) {
    return { label: `${emptyCount} empty`, variant: "empty" as const };
  }
  if (lowCount > 0) {
    return { label: `${lowCount} low`, variant: "low" as const };
  }
  return { label: "All good", variant: "good" as const };
}

const STATUS_STYLES = {
  low: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  expiring: "bg-rose-500/10 text-rose-500 border-rose-500/20",
  empty: "bg-destructive/10 text-destructive border-destructive/20",
  good: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
};

export function CategoryCard({ category, index, items }: CategoryCardProps) {
  const status = getCategoryStatus(items);
  const topItems = items.slice(0, 3);
  const remaining = items.length - topItems.length;

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  const totalThreshold = items.reduce(
    (sum, item) => sum + item.threshold,
    0,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
    >
      <Link
        to="/app/$categoryId"
        params={{ categoryId: category._id }}
        className={cn(
          "group block rounded-2xl border border-border bg-card p-4",
          "transition-all duration-200 hover:border-primary/30 hover:shadow-lg",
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
              <p className="text-xs text-para">
                {items.length} items
              </p>
            </div>
          </div>
          {items.length > 0 && (
            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                STATUS_STYLES[status.variant],
              )}
            >
              {status.label}
            </span>
          )}
        </div>

        {/* Item chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {topItems.map((item) => (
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
          {remaining > 0 && (
            <span className="text-xs text-para">+{remaining}</span>
          )}
        </div>

        {/* Stock bar */}
        {items.length > 0 && (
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
