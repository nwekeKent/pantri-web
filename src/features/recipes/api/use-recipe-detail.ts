import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { Recipe } from "../types";

export function useRecipeDetail(recipeId: string | undefined) {
  const recipe = useQuery(
    api.recipes.getRecipeDetail,
    recipeId ? { recipeId: recipeId as Id<"recipes"> } : "skip",
  );
  const cachedRecipe = useCachedQueryValue(
    recipeId ? createQueryCacheKey("recipes.getRecipeDetail", { recipeId }) : null,
    recipe,
  );

  return {
    recipe: (cachedRecipe as Recipe | null | undefined) ?? null,
    isLoading: cachedRecipe === undefined,
  };
}
