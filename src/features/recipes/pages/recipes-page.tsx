import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { useRecipes } from "../hooks";
import { RecipeCard } from "../components/recipe-card";

export function RecipesPage() {
  const { recipes } = useRecipes();
  const { open } = useSheetStore();

  return (
    <div className="flex flex-col gap-5 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-lg font-semibold text-foreground">
          Saved recipes
        </h1>
        <Button variant="outline" size="sm" onClick={() => open("new-recipe")}>
          <Icon icon={Add01Icon} size={16} />
          New recipe
        </Button>
      </motion.div>

      {/* Recipe cards */}
      {recipes.length > 0 && (
        <div className="flex flex-col gap-4">
          {recipes.map((recipe, index) => (
            <RecipeCard key={recipe.id} recipe={recipe} index={index} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {recipes.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-para">No recipes yet</p>
        </div>
      )}
    </div>
  );
}
