import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { PantryStats } from "../types";

interface DashboardStatsProps {
  stats: PantryStats;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const items = [
    { label: "Total items", value: stats.totalItems, color: "text-foreground" },
    { label: "Running low", value: stats.runningLow, color: "text-amber-500" },
    {
      label: "Out of stock",
      value: stats.outOfStock,
      color: "text-destructive",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className="rounded-2xl border border-border bg-card p-4"
        >
          <p className="text-xs text-para">{item.label}</p>
          <p className={cn("mt-1 text-2xl font-bold tabular-nums", item.color)}>
            {item.value}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
