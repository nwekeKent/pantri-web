import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { Recipe } from "../types";

export function useRecipeDetail(recipeId: string | undefined) {
  const recipe = useQuery(
    api.recipes.getRecipeDetail,
    recipeId ? { recipeId: recipeId as Id<"recipes"> } : "skip",
  );

  return {
    recipe: (recipe as Recipe | null | undefined) ?? null,
    isLoading: recipe === undefined,
  };
}
