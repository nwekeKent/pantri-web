import { createFileRoute } from "@tanstack/react-router";
import { PantriEmpty } from "@/components/ui/empty-states/pantri-empty";
// import { ListsEmpty } from "@/components/ui/empty-states/lists-empty";

export const Route = createFileRoute("/app/")({
  component: AppIndex,
});

function AppIndex() {
  return <PantriEmpty />;
}
