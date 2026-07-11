import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useAddToRestockList() {
  const mutation = useMutation(api.pantry.addToRestockList);

  return useCallback(
    async (itemId: Id<"pantryItems">) => {
      await mutation({ itemId });
    },
    [mutation],
  );
}
