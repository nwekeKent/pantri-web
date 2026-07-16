import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useDeleteItem() {
  const deleteItemMutation = useMutation(api.pantry.deleteItem);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (itemId: Id<"pantryItems">) => {
      requireOnline();
      await deleteItemMutation({ itemId });
    },
    [deleteItemMutation, requireOnline],
  );
}
