import { motion } from "motion/react";
import { useHousehold } from "@/hooks/use-household";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { RecipesEmpty } from "@/components/ui/empty-states/recipes-empty";
import { useRecipes } from "../hooks";
import { RecipeCard } from "../components/recipe-card";

export function RecipesPage() {
  const { household, canWrite, isLoading: householdLoading } = useHousehold();
  const { recipes, isLoading: recipesLoading } = useRecipes(household?._id);
  const { open } = useSheetStore();

  const isLoading = householdLoading || recipesLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="flex flex-col gap-4">
          <RecipeCardSkeleton />
          <RecipeCardSkeleton />
          <RecipeCardSkeleton />
        </div>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="flex flex-1 items-center justify-center"
      >
        <RecipesEmpty
          onSaveRecipe={canWrite ? () => open("new-recipe") : undefined}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-5 pb-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">Saved recipes</h1>
        {canWrite ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => open("new-recipe")}
          >
            <Icon icon={Add01Icon} size={16} />
            New recipe
          </Button>
        ) : null}
      </div>

      {/* Recipe cards */}
      <div className="flex flex-col gap-4">
        {recipes.map((recipe, index) => (
          <RecipeCard
            key={recipe._id}
            recipe={recipe}
            index={index}
            canWrite={canWrite}
          />
        ))}
      </div>
    </motion.div>
  );
}

function RecipeCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
    </div>
  );
}
