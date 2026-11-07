import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function usePushToList() {
  const mutation = useMutation(api.recipes.addListItemsFromRecipe);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      listId: Id<"shoppingLists">;
      recipeId: Id<"recipes">;
      servingMultiplier: number;
      ingredientIds?: Id<"recipeIngredients">[];
    }) => {
      requireOnline();
      return await mutation(args);
    },
    [mutation, requireOnline],
  );
}
