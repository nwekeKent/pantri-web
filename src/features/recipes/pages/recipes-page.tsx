import { useHousehold } from "@/hooks/use-household";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useRecipes } from "../hooks";
import { RecipeCard } from "../components/recipe-card";

export function RecipesPage() {
  const { household, isLoading: householdLoading } = useHousehold();
  const { recipes, isLoading: recipesLoading } = useRecipes(
    household?._id,
  );
  const { open } = useSheetStore();

  const isLoading = householdLoading || recipesLoading;

  return (
    <div className="flex flex-col gap-5 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          Saved recipes
        </h1>
        <Button variant="outline" size="sm" onClick={() => open("new-recipe")}>
          <Icon icon={Add01Icon} size={16} />
          New recipe
        </Button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex-1 flex items-center justify-center py-12">
          <p className="text-sm text-para">Loading recipes…</p>
        </div>
      )}

      {/* Recipe cards */}
      {!isLoading && recipes.length > 0 && (
        <div className="flex flex-col gap-4">
          {recipes.map((recipe, index) => (
            <RecipeCard key={recipe._id} recipe={recipe} index={index} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && recipes.length === 0 && (
        <div className="flex-1 flex items-center justify-center py-12">
          <p className="text-sm text-para">No recipes yet</p>
        </div>
      )}
    </div>
  );
}
