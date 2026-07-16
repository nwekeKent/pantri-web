import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useAddToList() {
  const mutation = useMutation(api.pantry.addToList);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      itemId: Id<"pantryItems">;
      listId: Id<"shoppingLists">;
    }) => {
      requireOnline();
      await mutation(args);
    },
    [mutation, requireOnline],
  );
}
