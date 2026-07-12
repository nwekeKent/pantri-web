import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/features/pantry";
import { z } from "zod";

export const Route = createFileRoute("/app/$categoryId")({
  component: CategoryDetail,
  validateSearch: z.object({
    id: z.string().optional(),
  }),
});

function CategoryDetail() {
  const { categoryId } = Route.useParams();
  const { id } = Route.useSearch();
  const actualId = id ?? categoryId;
  return <CategoryPage categoryId={actualId} />;
}
