import { createFileRoute } from "@tanstack/react-router";
import { RecipeDetailPage } from "@/features/recipes";
import { z } from "zod";

export const Route = createFileRoute("/app/recipes/$recipeId")({
  component: RecipeDetail,
  validateSearch: z.object({
    id: z.string().optional(),
  }),
});

function RecipeDetail() {
  const { recipeId } = Route.useParams();
  const { id } = Route.useSearch();
  const actualId = id ?? recipeId;
  return <RecipeDetailPage recipeId={actualId} />;
}
