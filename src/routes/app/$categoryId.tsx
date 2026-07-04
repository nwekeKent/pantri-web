import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/features/pantry";

export const Route = createFileRoute("/app/$categoryId")({
  component: CategoryDetail,
});

function CategoryDetail() {
  const { categoryId } = Route.useParams();
  return <CategoryPage categoryId={categoryId} />;
}
