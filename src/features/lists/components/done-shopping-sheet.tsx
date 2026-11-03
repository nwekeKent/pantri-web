import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type PreviewRow = {
  itemId: Id<"listItems">;
  name: string;
  amount: number;
  unit?: string;
  match: "linked" | "name" | "unit_mismatch" | "none";
  pantryItemName?: string;
  pantryUnit?: string;
  currentAmount?: number;
};

function formatQty(amount: number, unit?: string) {
  const rounded = Math.round(amount * 100) / 100;
  return `${rounded}${unit ? ` ${unit}` : ""}`;
}

function rowNote(row: PreviewRow) {
  if (row.match === "none") return "Not in pantry · will just be cleared";
  if (row.match === "unit_mismatch") {
    return `Pantry tracks ${row.pantryItemName} in ${row.pantryUnit ?? "no unit"} · will just be cleared`;
  }
  const current = row.currentAmount ?? 0;
  return `Pantry: ${formatQty(current, row.unit)} → ${formatQty(current + row.amount, row.unit)}`;
}

export function DoneShoppingSheet({
  open,
  onClose,
  listId,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  listId: string;
  onConfirm: (restockItemIds: Id<"listItems">[]) => Promise<void>;
}) {
  const preview = useQuery(
    api.lists.getShoppingCompletionPreview,
    open ? { listId: listId as Id<"shoppingLists"> } : "skip",
  ) as PreviewRow[] | undefined;
  // Rows the user has opted out of restocking; everything matchable is on by default.
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const restockable = useMemo(
    () =>
      (preview ?? []).filter(
        (row) => row.match === "linked" || row.match === "name",
      ),
    [preview],
  );
  const selectedIds = restockable
    .filter((row) => !excluded.has(row.itemId))
    .map((row) => row.itemId);

  const handleClose = () => {
    if (isSubmitting) return;
    setExcluded(new Set());
    onClose();
  };

  const toggle = (itemId: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm(selectedIds);
      setExcluded(new Set());
      onClose();
    } catch {
      // The error toast is shown by the caller; keep the sheet open to retry.
    } finally {
      setIsSubmitting(false);
    }
  };

  const total = preview?.length ?? 0;

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Done shopping"
      description="Add what you bought to the pantry and clear ticked items."
      snapPoints={["auto", 0.92]}
    >
      <div className="flex flex-col gap-5">
        {preview === undefined ? (
          <p className="py-6 text-center text-sm text-para">Loading…</p>
        ) : total === 0 ? (
          <p className="py-6 text-center text-sm text-para">
            No ticked items to finish.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {preview.map((row) => {
              const canRestock =
                row.match === "linked" || row.match === "name";
              const checked = canRestock && !excluded.has(row.itemId);
              return (
                <button
                  key={row.itemId}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={!canRestock || isSubmitting}
                  onClick={() => toggle(row.itemId)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors",
                    checked ? "border-primary/40" : "border-border",
                    !canRestock && "cursor-default opacity-70",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                      checked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border",
                    )}
                  >
                    {checked && (
                      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M2.5 7L5.5 10L11.5 4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {row.name}
                      <span className="font-normal text-para">
                        {" "}
                        · {formatQty(row.amount, row.unit)}
                      </span>
                    </span>
                    <span className="block text-xs text-para">
                      {canRestock && !checked
                        ? "Won't update pantry · will be cleared"
                        : rowNote(row)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={handleConfirm}
            disabled={isSubmitting || !preview || total === 0}
          >
            {isSubmitting
              ? "Finishing…"
              : selectedIds.length > 0
                ? `Restock ${selectedIds.length} & clear`
                : `Clear ${total} ticked`}
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
