import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useDeleteRecipe() {
  const mutation = useMutation(api.recipes.deleteRecipe);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (recipeId: Id<"recipes">) => {
      requireOnline();
      await mutation({ recipeId });
    },
    [mutation, requireOnline],
  );
}
