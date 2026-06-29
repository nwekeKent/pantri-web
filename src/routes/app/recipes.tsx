import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/recipes")({
  component: Recipes,
});

function Recipes() {
  return <div>Recipes</div>;
}
