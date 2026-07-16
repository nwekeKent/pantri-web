import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useUpdateStock() {
  const updateStockMutation = useMutation(api.pantry.updateStock);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (itemId: Id<"pantryItems">, newAmount: number) => {
      requireOnline();
      await updateStockMutation({ itemId, newAmount });
    },
    [updateStockMutation, requireOnline],
  );
}
