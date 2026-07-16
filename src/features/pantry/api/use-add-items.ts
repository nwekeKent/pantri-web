import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useAddItems() {
  const addItemsMutation = useMutation(api.pantry.addItems);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (
      householdId: Id<"households">,
      formItems: Array<{
        name: string;
        categoryId: string;
        amount: number;
        unit: string | null;
        threshold: number;
        autoRestock: boolean;
      }>,
    ) => {
      requireOnline();
      await addItemsMutation({
        householdId,
        items: formItems.map((item) => ({
          name: item.name,
          categoryId: item.categoryId as Id<"categories">,
          amount: item.amount,
          unit: item.unit ?? undefined,
          threshold: item.threshold,
          autoRestock: item.autoRestock,
        })),
      });
    },
    [addItemsMutation, requireOnline],
  );
}
