import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/app/recipes")({
  component: RecipesLayout,
});

function RecipesLayout() {
  return <Outlet />;
}
