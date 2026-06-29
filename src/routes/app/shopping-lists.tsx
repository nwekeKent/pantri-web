import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/shopping-lists")({
  component: ShoppingLists,
});

function ShoppingLists() {
  return <div>Shopping Lists</div>;
}
