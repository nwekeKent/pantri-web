import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft01Icon,
  PencilEdit01Icon,
  Copy01Icon,
  ShoppingCartCheck01Icon,
} from "@hugeicons/core-free-icons";
import { useHousehold } from "@/hooks/use-household";
import { usePantryCategories } from "@/features/pantry";
import type { PantryCategory } from "@/features/pantry";
import { useRecipeDetail } from "../hooks";
import { useSheetStore } from "@/store/index";
import type { RecipeIngredient } from "../types";

export function RecipeDetailPage({ recipeId }: { recipeId: string }) {
  const { household, canWrite } = useHousehold();
  const householdId = household?._id;
  const { recipe, isLoading } = useRecipeDetail(recipeId);
  const { open } = useSheetStore();
  const categories = usePantryCategories(householdId) ?? [];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div className="flex items-center gap-3 py-2">
          <div className="flex flex-1 justify-start">
            <Skeleton className="h-9 w-24 rounded-lg" />
          </div>
          <Skeleton className="h-6 w-40" />
          <div className="flex flex-1 justify-end" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-4 w-48" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-3 w-20" />
            <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-12" />
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-12" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-background/50 p-1">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="flex min-h-[calc(var(--app-viewport-height)-12rem)] flex-col items-center justify-center gap-4 text-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold text-foreground">
            Recipe not found
          </h1>
          <p className="max-w-xs text-sm text-para">
            This recipe may have been deleted or you may no longer have access.
          </p>
        </div>
        <Link
          to="/app/recipes"
          className="inline-flex items-center rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
        >
          Back to recipes
        </Link>
      </div>
    );
  }

  const grouped = groupIngredientsByCategory(recipe.ingredients, categories);

  return (
    <div className="flex flex-col gap-5 pb-24">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 justify-start">
          <Link
            to="/app/recipes"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
          >
            <Icon icon={ArrowLeft01Icon} size={16} />
            Recipes
          </Link>
        </div>
        <h1
          className="min-w-0 max-w-[50%] truncate text-center text-lg font-semibold text-foreground"
          title={recipe.name}
        >
          {recipe.name}
        </h1>
        <div className="flex flex-1 justify-end" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4"
      >
        <p className="text-sm text-para">
          Base {recipe.baseServings} serving{recipe.baseServings !== 1 ? "s" : ""} · {recipe.ingredients.length} ingredients
        </p>

        <div className="flex flex-col gap-3">
          {grouped.map(([categoryName, ingredients]) => (
            <div key={categoryName} className="flex flex-col gap-2">
              {categoryName !== "Uncategorized" && (
                <h3 className="text-xs font-medium text-para uppercase tracking-wider">
                  {categoryName}
                </h3>
              )}
              <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
                {ingredients.map((ing) => (
                  <div
                    key={ing._id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-foreground">{ing.name}</span>
                    <span className="text-para">
                      {ing.amount
                        ? `${ing.amount}${ing.unit ? ` ${ing.unit}` : ""}`
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {canWrite ? (
          <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg border border-border bg-background/50 p-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              open("new-recipe", { recipeId: recipe._id, mode: "edit" })
            }
            className="h-auto flex-col gap-1 px-2 py-3 text-xs text-para"
          >
            <Icon icon={PencilEdit01Icon} size={18} />
            <span className="leading-tight">Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              open("new-recipe", { recipeId: recipe._id, mode: "duplicate" })
            }
            className="h-auto flex-col gap-1 px-2 py-3 text-xs text-para"
          >
            <Icon icon={Copy01Icon} size={18} />
            <span className="leading-tight">Duplicate</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              open("push-to-list", { recipeId: recipe._id, recipeName: recipe.name })
            }
            className="h-auto flex-col gap-1 px-2 py-3 text-xs text-para"
          >
            <Icon icon={ShoppingCartCheck01Icon} size={18} />
            <span className="leading-tight">Push to list</span>
          </Button>
          </div>
        ) : null}
      </motion.div>
    </div>
  );
}

function groupIngredientsByCategory(
  ingredients: RecipeIngredient[],
  categories: PantryCategory[],
): [string, RecipeIngredient[]][] {
  const groups = new Map<string, RecipeIngredient[]>();
  for (const ing of ingredients) {
    const catName =
      categories.find((c) => c._id === ing.categoryId)?.name ?? "Uncategorized";
    const group = groups.get(catName) ?? [];
    group.push(ing);
    groups.set(catName, group);
  }
  return Array.from(groups.entries());
}
