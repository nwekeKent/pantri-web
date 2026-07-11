import { createFileRoute } from "@tanstack/react-router";
import { RecipeDetailPage } from "@/features/recipes";

export const Route = createFileRoute("/app/recipes/$recipeId")({
  component: RecipeDetail,
});

function RecipeDetail() {
  const { recipeId } = Route.useParams();
  return <RecipeDetailPage recipeId={recipeId} />;
}
