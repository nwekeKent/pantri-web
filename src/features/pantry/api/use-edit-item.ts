import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useEditItem() {
  const editItemMutation = useMutation(api.pantry.editItem);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (
      itemId: Id<"pantryItems">,
      updates: {
        name?: string;
        amount?: number;
        unit?: string | null;
        threshold?: number;
        autoRestock?: boolean;
      },
    ) => {
      requireOnline();
      await editItemMutation({
        itemId,
        updates,
      });
    },
    [editItemMutation, requireOnline],
  );
}
