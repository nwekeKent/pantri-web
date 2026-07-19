import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/features/auth/login-page";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});
