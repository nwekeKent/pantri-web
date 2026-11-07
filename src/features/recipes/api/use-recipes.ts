import { useMemo } from "react";
import { useQuery } from "convex/react";
import { useHiddenByUndo } from "@/lib/undoable-delete";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { RecipeSummary } from "../types";

export function useRecipes(householdId: string | undefined) {
  const recipes = useQuery(
    api.recipes.getRecipes,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedRecipes = useCachedQueryValue(
    householdId ? createQueryCacheKey("recipes.getRecipes", { householdId }) : null,
    recipes,
  );

  const hidden = useHiddenByUndo();
  const visible = useMemo(
    () =>
      ((cachedRecipes as RecipeSummary[] | undefined) ?? []).filter(
        (recipe) => !hidden.has(`recipe:${recipe._id}`),
      ),
    [cachedRecipes, hidden],
  );

  return {
    recipes: visible,
    isLoading: cachedRecipes === undefined,
  };
}
