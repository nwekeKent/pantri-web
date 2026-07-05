import { useEffect } from "react";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { useConvexAuth, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

// Auto-signs in as anonymous when not authenticated, and runs the
// idempotent getOrCreateUser mutation on first authentication to onboard
// the household + default categories + restock list.
function AnonymousAuthGate() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn } = useAuthActions();
  const getOrCreateUser = useMutation(api.auth.getOrCreateUser);

  // 1. Auto anonymous sign-in
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      void signIn("anonymous");
    }
  }, [isLoading, isAuthenticated, signIn]);

  // 2. Idempotent onboarding mutation
  useEffect(() => {
    if (isAuthenticated) {
      void getOrCreateUser({});
    }
  }, [isAuthenticated, getOrCreateUser]);

  return null;
}

export const Route = createRootRoute({
  component: () => (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AnonymousAuthGate />
      <Outlet />
      {!import.meta.env.DEV && <TanStackRouterDevtools />}
    </ThemeProvider>
  ),
});