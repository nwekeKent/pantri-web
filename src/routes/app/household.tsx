import { createFileRoute } from "@tanstack/react-router";
import { HouseholdPage } from "@/features/settings";

export const Route = createFileRoute("/app/household")({
  component: Household,
});

function Household() {
  return <HouseholdPage />;
}
