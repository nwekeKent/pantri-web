import { createFileRoute } from "@tanstack/react-router";
import { ListDetailPage } from "@/features/lists";
import { z } from "zod";

export const Route = createFileRoute("/app/shopping-lists/$listId")({
  component: ShoppingListDetail,
  validateSearch: z.object({
    id: z.string().optional(),
  }),
});

function ShoppingListDetail() {
  const { listId } = Route.useParams();
  const { id } = Route.useSearch();
  const actualId = id ?? listId;
  return <ListDetailPage listId={actualId} />;
}
