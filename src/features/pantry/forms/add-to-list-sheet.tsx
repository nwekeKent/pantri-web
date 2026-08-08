import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { RequiredLabel } from "@/components/ui/required-label";
import { getErrorMessage } from "@/lib/utils";
import { useHousehold } from "@/hooks/use-household";
import { useLists } from "@/features/lists/hooks";
import type { Id } from "@/convex/_generated/dataModel";
import { useAddToList, usePantryItems } from "../api";

export function AddToListSheet({
  open,
  onClose,
  onExitComplete,
  itemId,
}: {
  open: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  itemId?: string;
}) {
  const { household } = useHousehold();
  const householdId = household?._id;
  const { restockList, active, isLoading: listsLoading } = useLists(householdId);
  const { items, isLoading: itemLoading } = usePantryItems(householdId);
  const addToList = useAddToList();

  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const item = items.find((pantryItem) => pantryItem._id === itemId);
  const lists = useMemo(
    () => [restockList, ...active].filter((list) => list !== null),
    [active, restockList],
  );

  const handleClose = () => {
    if (isSubmitting) return;
    setSelectedListId(null);
    onClose();
  };

  const handleConfirm = async () => {
    if (!itemId || !selectedListId) return;
    setIsSubmitting(true);
    try {
      await toast.promise(
        addToList({
          itemId: itemId as Id<"pantryItems">,
          listId: selectedListId as Id<"shoppingLists">,
        }),
        {
          loading: "Adding to list…",
          success: "Added to list",
          error: (err) => `Could not add to list: ${getErrorMessage(err)}`,
        },
      );
      setIsSubmitting(false);
      setSelectedListId(null);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!item && !itemLoading) return null;

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      onExitComplete={onExitComplete}
      title="Add to list"
      description={item ? item.name : undefined}
      snapPoints={["auto", 0.92]}
    >
      <div className="flex flex-col gap-5">
        {itemLoading && (
          <div className="py-8 text-center text-sm text-para">
            Loading item…
          </div>
        )}

        {item && (
          <>
            <div className="flex flex-col gap-2">
              <RequiredLabel className="text-sm font-medium text-foreground">
                Choose a list
              </RequiredLabel>
              {listsLoading && (
                <p className="text-sm text-para">Loading lists…</p>
              )}
              {!listsLoading && lists.length === 0 && (
                <p className="text-sm text-para">No lists available</p>
              )}
              <div className="flex flex-col gap-2">
                {lists.map((list) => (
                  <Button
                    key={list._id}
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedListId(list._id)}
                    aria-pressed={selectedListId === list._id}
                    disabled={isSubmitting}
                    className="h-auto w-full justify-between px-4 py-3 text-left"
                    style={{
                      borderColor:
                        selectedListId === list._id
                          ? "var(--color-primary)"
                          : "var(--color-border)",
                      backgroundColor:
                        selectedListId === list._id
                          ? "color-mix(in srgb, var(--color-primary) 10%, transparent)"
                          : "var(--color-card)",
                    }}
                  >
                    <span className="text-sm font-medium text-foreground">
                      {list.name}
                    </span>
                    <span className="text-xs text-para">
                      {list.itemCount} items
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleClose}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={handleConfirm}
                disabled={!selectedListId || isSubmitting}
              >
                {isSubmitting ? "Adding…" : "Add to list"}
              </Button>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
}
