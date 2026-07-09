import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useUpdateStock() {
  const updateStockMutation = useMutation(api.pantry.updateStock);

  return useCallback(
    async (itemId: Id<"pantryItems">, newAmount: number) => {
      await updateStockMutation({ itemId, newAmount });
    },
    [updateStockMutation],
  );
}
