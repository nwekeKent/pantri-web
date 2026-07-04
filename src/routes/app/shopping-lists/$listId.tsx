import { createFileRoute } from "@tanstack/react-router";
import { ListDetailPage } from "@/features/lists";

export const Route = createFileRoute("/app/shopping-lists/$listId")({
  component: ShoppingListDetail,
});

function ShoppingListDetail() {
  const { listId } = Route.useParams();
  return <ListDetailPage listId={listId} />;
}
