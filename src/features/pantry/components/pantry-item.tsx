import { useState } from "react";
import NumberFlow from "@number-flow/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StockBar } from "./stock-bar";
import type { PantryItem as PantryItemType, ItemStatus } from "../types";

interface PantryItemProps {
  item: PantryItemType;
  onUpdateStock?: (id: string, newAmount: number) => void;
}

function getItemStatus(item: PantryItemType): {
  label: string;
  variant: ItemStatus;
} {
  if (item.amount === 0) {
    return { label: "Empty", variant: "empty" };
  }
  if (item.amount <= item.threshold) {
    return { label: "Low", variant: "low" };
  }
  return { label: "", variant: "good" };
}

const STATUS_STYLES = {
  low: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  empty: "bg-destructive/10 text-destructive border-destructive/20",
  good: "",
};

export function PantryItem({ item, onUpdateStock }: PantryItemProps) {
  const [amount, setAmount] = useState(item.amount);
  const status = getItemStatus({ ...item, amount });
  const isLow = amount <= item.threshold;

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
    <div>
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
        <div className="flex items-center p-1 rounded-lg gap-1 bg-background">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-card"
            onClick={handleDecrement}
          >
            −
          </Button>
          <NumberFlow
            value={amount}
            className="w-6 text-center text-sm font-medium tabular-nums"
            format={{ notation: "standard" }}
          />
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-card"
            onClick={handleIncrement}
          >
            +
          </Button>
        </div>
      </div>

      {/* Stock bar */}
      <StockBar amount={amount} threshold={item.threshold} className="mt-3" />
    </div>
  );
}

export function getPantryItemStatus(item: PantryItemType): {
  label: string;
  variant: ItemStatus;
} {
  return getItemStatus(item);
}
