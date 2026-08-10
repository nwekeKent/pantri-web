import { createFileRoute, redirect } from "@tanstack/react-router";
import { LandingPage } from "@/components/features/landing";
import { isStandalonePwa } from "@/lib/pwa";

export const Route = createFileRoute("/")({
  component: LandingPage,
  beforeLoad: () => {
    if (isStandalonePwa()) {
      throw redirect({ to: "/app" });
    }
  },
});
