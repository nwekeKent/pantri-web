import { useQuery } from "convex/react";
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

  return {
    recipes: (cachedRecipes as RecipeSummary[] | undefined) ?? [],
    isLoading: cachedRecipes === undefined,
  };
}
