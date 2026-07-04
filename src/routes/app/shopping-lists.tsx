import { createFileRoute } from "@tanstack/react-router";
import { ListsPage } from "@/features/lists";

export const Route = createFileRoute("/app/shopping-lists")({
  component: ShoppingLists,
});

function ShoppingLists() {
  return <ListsPage />;
}
