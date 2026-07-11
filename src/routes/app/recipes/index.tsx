import { createFileRoute } from "@tanstack/react-router";
import { RecipesPage } from "@/features/recipes";

export const Route = createFileRoute("/app/recipes/")({
  component: RecipesIndex,
});

function RecipesIndex() {
  return <RecipesPage />;
}
