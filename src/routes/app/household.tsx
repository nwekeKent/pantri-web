import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/household")({
  component: Household,
});

function Household() {
  return <div>Household</div>;
}
