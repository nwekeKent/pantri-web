import { createFileRoute } from "@tanstack/react-router";
import { PantryPage } from "@/features/pantry";

export const Route = createFileRoute("/app/")({
  component: AppIndex,
});

function AppIndex() {
  return <PantryPage />;
}
