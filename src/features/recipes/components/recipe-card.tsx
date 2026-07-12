import { motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PencilEdit01Icon,
  Copy01Icon,
  Delete01Icon,
  ShoppingCartCheck01Icon,
  MoreVerticalIcon,
} from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useDeleteRecipe } from "../api/use-delete-recipe";
import { slugify, getErrorMessage } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";
import type { RecipeSummary } from "../types";

interface RecipeCardProps {
  recipe: RecipeSummary;
  index: number;
}

export function RecipeCard({ recipe, index }: RecipeCardProps) {
  const { open } = useSheetStore();
  const deleteRecipe = useDeleteRecipe();
  const previewCount = Math.min(recipe.previewIngredients.length, 3);
  const remaining = recipe.ingredientCount - previewCount;

  const handleDelete = async () => {
    await toast.promise(deleteRecipe(recipe._id as Id<"recipes">), {
      loading: "Deleting…",
      success: "Recipe deleted",
      error: (err) => `Could not delete: ${getErrorMessage(err)}`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
      className="rounded-lg border border-border bg-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            to="/app/recipes/$recipeId"
            params={{ recipeId: slugify(recipe.name) }}
            search={{ id: recipe._id }}
            className="block"
          >
            <h3 className="font-semibold text-foreground">{recipe.name}</h3>
          </Link>
          <p className="mt-0.5 text-xs text-para">
            {recipe.ingredientCount} ingredients · base {recipe.baseServings}{" "}
            servings
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 shrink-0"
            >
              <Icon icon={MoreVerticalIcon} size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto">
            <DropdownMenuItem
              onClick={() =>
                open("new-recipe", {
                  recipeId: recipe._id,
                  mode: "edit",
                })
              }
            >
              <Icon icon={PencilEdit01Icon} size={16} />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                open("new-recipe", {
                  recipeId: recipe._id,
                  mode: "duplicate",
                })
              }
            >
              <Icon icon={Copy01Icon} size={16} />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                open("push-to-list", {
                  recipeId: recipe._id,
                  recipeName: recipe.name,
                })
              }
            >
              <Icon icon={ShoppingCartCheck01Icon} size={16} />
              Add to list
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleDelete}>
              <Icon icon={Delete01Icon} size={16} />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {recipe.previewIngredients.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recipe.previewIngredients.slice(0, 3).map((name) => (
            <span
              key={name}
              className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-foreground"
            >
              {name}
            </span>
          ))}
          {remaining > 0 && (
            <span className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-para">
              +{remaining} more
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
