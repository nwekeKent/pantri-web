import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  PencilEdit01Icon,
  Copy01Icon,
  ArrowRight01Icon,
  MoreVerticalIcon,
} from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import type { RecipeSummary } from "../types";

interface RecipeCardProps {
  recipe: RecipeSummary;
  index: number;
}

export function RecipeCard({ recipe, index }: RecipeCardProps) {
  const { open } = useSheetStore();
  const remaining = recipe.ingredientCount - recipe.topIngredients.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
      className="rounded-2xl border border-border bg-card p-4"
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-foreground">{recipe.name}</h3>
          <p className="mt-0.5 text-xs text-para">
            {recipe.ingredientCount} ingredients · base {recipe.baseServings}{" "}
            servings
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() =>
            open("recipe-options", {
              recipeId: recipe.id,
              recipeName: recipe.name,
            })
          }
        >
          <Icon icon={MoreVerticalIcon} size={16} />
        </Button>
      </div>

      {/* Ingredient tags */}
      {recipe.topIngredients.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recipe.topIngredients.map((ing) => (
            <span
              key={ing.name}
              className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-foreground"
              style={
                ing.categoryColor
                  ? {
                      borderLeftColor: ing.categoryColor,
                      borderLeftWidth: "2px",
                    }
                  : undefined
              }
            >
              {ing.name}
            </span>
          ))}
          {remaining > 0 && (
            <span className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-para">
              +{remaining} more
            </span>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-background/50 p-1">
        <button
          onClick={() =>
            open("new-recipe", {
              recipeId: recipe.id,
              mode: "edit",
            })
          }
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-3 text-xs font-medium text-para transition-colors hover:bg-muted"
        >
          <Icon icon={PencilEdit01Icon} size={18} />
          <span className="leading-tight">Edit</span>
        </button>
        <button
          onClick={() => {
            // TODO: wire to mutation
            console.log("Duplicate recipe", recipe.id);
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-3 text-xs font-medium text-para transition-colors hover:bg-muted"
        >
          <Icon icon={Copy01Icon} size={18} />
          <span className="leading-tight">Duplicate</span>
        </button>
        <button
          onClick={() =>
            open("push-to-list", {
              recipeId: recipe.id,
              recipeName: recipe.name,
            })
          }
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <Icon icon={ArrowRight01Icon} size={18} />
          <span className="leading-tight">Push to list</span>
        </button>
      </div>
    </motion.div>
  );
}
