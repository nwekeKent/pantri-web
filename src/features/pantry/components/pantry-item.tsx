import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PencilEdit01Icon } from "@hugeicons/core-free-icons";
import { StockBar } from "./stock-bar";
import type { PantryItem as PantryItemType, ItemStatus } from "../types";

interface PantryItemProps {
  item: PantryItemType;
  onUpdateStock?: (id: string, newAmount: number) => void;
  onEdit?: (id: string) => void;
}

function getItemStatus(item: PantryItemType): {
  label: string;
  variant: ItemStatus;
} {
  if (item.amount === 0) {
    return { label: "Empty", variant: "empty" };
  }
  const now = Date.now();
  const threeDaysFromNow = now + 3 * 24 * 60 * 60 * 1000;

  if (item.expiryDate && item.expiryDate <= threeDaysFromNow) {
    const days = item.expiryDate
      ? Math.ceil((item.expiryDate - now) / (24 * 60 * 60 * 1000))
      : 0;
    return {
      label: days <= 0 ? "Expired" : "Expiring",
      variant: "expiring",
    };
  }
  if (item.amount <= item.threshold) {
    return { label: "Low", variant: "low" };
  }
  return { label: "", variant: "good" };
}

const STATUS_STYLES = {
  low: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  expiring: "bg-rose-500/10 text-rose-500 border-rose-500/20",
  empty: "bg-destructive/10 text-destructive border-destructive/20",
  good: "",
};

export function PantryItem({ item, onUpdateStock, onEdit }: PantryItemProps) {
  const [amount, setAmount] = useState(item.amount);
  const status = getItemStatus({ ...item, amount });
  const isLow = amount <= item.threshold;
  const isExpiring = status.variant === "expiring";

  const handleDecrement = () => {
    if (amount > 0) {
      const newAmount = amount - 1;
      setAmount(newAmount);
      onUpdateStock?.(item._id, newAmount);
    }
  };

  const handleIncrement = () => {
    const newAmount = amount + 1;
    setAmount(newAmount);
    onUpdateStock?.(item._id, newAmount);
  };

  return (
    <motion.div
      layout
      className={cn(
        "rounded-2xl border bg-card p-4",
        isExpiring
          ? "border-red-300"
          : isLow
            ? "border-amber-500"
            : "border-border",
      )}
    >
      <div className="flex items-center gap-3">
        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-foreground">{item.name}</h4>
            {status.label && (
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                  STATUS_STYLES[status.variant],
                )}
              >
                {status.label}
              </span>
            )}
          </div>
          <p className="text-xs text-para">
            {amount} {item.unit ? `${item.unit} ` : ""}
            {isLow ? (
              <span className="text-amber-500">
                · min {item.threshold}
                {item.unit ? ` ${item.unit}` : ""}
              </span>
            ) : (
              <span>
                · min {item.threshold}
                {item.unit ? ` ${item.unit}` : ""}
              </span>
            )}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={handleDecrement}
          >
            −
          </Button>
          <span className="w-6 text-center text-sm font-medium tabular-nums">
            {amount}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={handleIncrement}
          >
            +
          </Button>
        </div>

        {/* Edit */}
        {onEdit && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 text-para hover:text-foreground"
            onClick={() => onEdit(item._id)}
          >
            <Icon icon={PencilEdit01Icon} size={16} />
          </Button>
        )}
      </div>

      {/* Stock bar */}
      <StockBar amount={amount} threshold={item.threshold} className="mt-3 " />
    </motion.div>
  );
}
