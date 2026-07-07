import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useEditItem() {
  const editItemMutation = useMutation(api.pantry.editItem);

  return useCallback(
    async (
      itemId: Id<"pantryItems">,
      updates: {
        name?: string;
        amount?: number;
        unit?: string | null;
        threshold?: number;
        autoRestock?: boolean;
        expiryDate?: string | null;
      },
    ) => {
      await editItemMutation({
        itemId,
        updates,
      });
    },
    [editItemMutation],
  );
}
