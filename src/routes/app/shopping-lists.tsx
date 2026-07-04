import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/app/shopping-lists")({
  component: ShoppingListsLayout,
});

function ShoppingListsLayout() {
  return <Outlet />;
}
