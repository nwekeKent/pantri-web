import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useAddToList() {
  const mutation = useMutation(api.pantry.addToList);

  return useCallback(
    async (args: {
      itemId: Id<"pantryItems">;
      listId: Id<"shoppingLists">;
    }) => {
      await mutation(args);
    },
    [mutation],
  );
}
