import { motion } from "motion/react";
import {
  Alert02Icon,
  FridgeIcon,
  CircleSlash2Icon
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import type { PantryStats } from "../types";

interface DashboardStatsProps {
  stats: PantryStats;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const items = [
    {
      label: "Total items",
      value: stats.totalItems,
      context: "In your pantry",
      color: "text-foreground",
      iconColor: "text-primary",
      iconBackground: "bg-primary/10",
      icon: FridgeIcon,
    },
    {
      label: "Running low",
      value: stats.runningLow,
      context: "Needs attention",
      color: "text-amber-500",
      iconColor: "text-amber-500",
      iconBackground: "bg-amber-500/10",
      icon: Alert02Icon,
    },
    {
      label: "Out of stock",
      value: stats.outOfStock,
      context: "Restock now",
      color: "text-destructive",
      iconColor: "text-destructive",
      iconBackground: "bg-destructive/10",
      icon: CircleSlash2Icon,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: index * 0.04, ease: "easeOut" }}
          className="group rounded-lg border border-border bg-card p-4 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-para">
              {item.label}
            </p>
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover:scale-105",
                item.iconBackground,
                item.iconColor,
              )}
            >
              <Icon icon={item.icon} size={17} strokeWidth={1.5} />
            </span>
          </div>
          <p className={cn("mt-4 text-3xl font-normal leading-none tabular-nums tracking-tight", item.color)}>
            {item.value}
          </p>
          <p className="mt-2 text-xs text-para">{item.context}</p>
        </motion.div>
      ))}
    </div>
  );
}
