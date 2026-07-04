import { createFileRoute } from "@tanstack/react-router";
import { ListsPage } from "@/features/lists";

export const Route = createFileRoute("/app/shopping-lists/")({
  component: ShoppingListsIndex,
});

function ShoppingListsIndex() {
  return <ListsPage />;
}
