import { useState } from "react";
import NumberFlow from "@number-flow/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Delete01Icon,
  MoreVerticalIcon,
  PencilEdit01Icon,
  ShoppingCartCheck01Icon,
} from "@hugeicons/core-free-icons";
import { StockBar } from "./stock-bar";
import type { PantryItem as PantryItemType, ItemStatus } from "../types";

interface PantryItemProps {
  item: PantryItemType;
  onUpdateStock?: (id: string, newAmount: number) => void;
  onEdit?: (id: string) => void;
  onAddToList?: (id: string) => void;
  onDelete?: (id: string) => void | Promise<void>;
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

export function PantryItem({
  item,
  onUpdateStock,
  onEdit,
  onAddToList,
  onDelete,
}: PantryItemProps) {
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [stock, setStock] = useState({
    sourceAmount: item.amount,
    amount: item.amount,
  });
  const amount = stock.sourceAmount === item.amount ? stock.amount : item.amount;
  const status = getItemStatus({ ...item, amount });
  const isLow = amount <= item.threshold;
  const hasActions = onEdit || onAddToList || onDelete;

  const handleDecrement = () => {
    if (amount > 0) {
      const newAmount = amount - 1;
      setStock({ sourceAmount: item.amount, amount: newAmount });
      onUpdateStock?.(item._id, newAmount);
    }
  };

  const handleIncrement = () => {
    const newAmount = amount + 1;
    setStock({ sourceAmount: item.amount, amount: newAmount });
    onUpdateStock?.(item._id, newAmount);
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card px-4 py-3 shadow-sm",
        status.variant === "low" && "border-amber-500",
        status.variant === "empty" && "border-destructive",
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
        {onUpdateStock ? (
          <div className="flex items-center p-1 rounded-lg gap-1 bg-background">
            <Button
              aria-label={`Decrease ${item.name} stock`}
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
              aria-label={`Increase ${item.name} stock`}
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-card"
              onClick={handleIncrement}
            >
              +
            </Button>
          </div>
        ) : null}

        {hasActions ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label={`Open actions for ${item.name}`}
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0 bg-card"
              >
                <Icon icon={MoreVerticalIcon} size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuItem onClick={() => onEdit?.(item._id)}>
                <Icon icon={PencilEdit01Icon} size={16} />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddToList?.(item._id)}>
                <Icon icon={ShoppingCartCheck01Icon} size={16} />
                Add to list
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setDeleteConfirmOpen(true)}
              >
                <Icon icon={Delete01Icon} size={16} />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title={`Delete ${item.name}?`}
        description="This pantry item and its linked shopping-list entries will be permanently deleted."
        confirmLabel="Delete item"
        onConfirm={async () => {
          await onDelete?.(item._id);
        }}
      />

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
