import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { RecipeSummary } from "../types";

export function useRecipes(householdId: string | undefined) {
  const recipes = useQuery(
    api.recipes.getRecipes,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  return {
    recipes: (recipes as RecipeSummary[] | undefined) ?? [],
    isLoading: recipes === undefined,
  };
}
