import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useDeleteItem() {
  const deleteItemMutation = useMutation(api.pantry.deleteItem);

  return useCallback(
    async (itemId: Id<"pantryItems">) => {
      await deleteItemMutation({ itemId });
    },
    [deleteItemMutation],
  );
}
