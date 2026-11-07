import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { QueryErrorBoundary } from "@/components/ui/query-error-boundary";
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
  onClearOnly,
}: {
  open: boolean;
  onClose: () => void;
  listId: string;
  onConfirm: (restockItemIds: Id<"listItems">[]) => Promise<void>;
  /** Fallback when the pantry preview can't load: just clear ticked rows. */
  onClearOnly: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  const handleClose = () => {
    if (busy) return;
    onClose();
  };

  const runAndClose = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
      onClose();
    } catch {
      // The error toast is shown by the caller; keep the sheet open to retry.
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Done shopping"
      description="Add what you bought to the pantry and clear ticked items."
      snapPoints={["auto", 0.92]}
    >
      {open ? (
        <QueryErrorBoundary
          resetKey={open}
          fallback={
            <div className="flex flex-col gap-5">
              <p className="py-4 text-center text-sm text-para">
                Couldn&apos;t load the pantry preview. You can still clear
                ticked items.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleClose}
                  disabled={busy}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => runAndClose(onClearOnly)}
                  disabled={busy}
                >
                  {busy ? "Clearing…" : "Clear ticked items"}
                </Button>
              </div>
            </div>
          }
        >
          <DoneShoppingContent
            listId={listId}
            busy={busy}
            onCancel={handleClose}
            onConfirm={(ids) => runAndClose(() => onConfirm(ids))}
          />
        </QueryErrorBoundary>
      ) : null}
    </BottomSheet>
  );
}

function DoneShoppingContent({
  listId,
  busy: isSubmitting,
  onCancel,
  onConfirm,
}: {
  listId: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (restockItemIds: Id<"listItems">[]) => Promise<void>;
}) {
  const preview = useQuery(api.lists.getShoppingCompletionPreview, {
    listId: listId as Id<"shoppingLists">,
  }) as PreviewRow[] | undefined;
  // Rows the user has opted out of restocking; everything matchable is on by default.
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set());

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

  const toggle = (itemId: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const handleConfirm = () => onConfirm(selectedIds);

  const total = preview?.length ?? 0;

  return (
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
            onClick={onCancel}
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
  );
}
