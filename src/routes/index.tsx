import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <main className="bg-green text-preset-5-bold h-screen">
      <h1>Testing this apps pre push</h1>
    </main>
  );
}
