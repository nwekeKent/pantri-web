import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

type IngredientInput = {
  name: string;
  amount?: number;
  unit?: string;
  categoryId?: Id<"categories">;
};

export function useCreateRecipe() {
  const mutation = useMutation(api.recipes.createRecipe);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      name: string;
      baseServings: number;
      ingredients: IngredientInput[];
    }) => {
      requireOnline();
      await mutation(args);
    },
    [mutation, requireOnline],
  );
}
