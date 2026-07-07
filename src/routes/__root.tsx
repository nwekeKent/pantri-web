import { useEffect } from "react";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { useMutation } from "convex/react";
import { useConvexAuth, useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

// Module-level flag survives StrictMode double-mount. Ensures anonymous
// sign-in fires exactly once per page load, not once per mount.
let authStarted = false;

// Auto-signs in as anonymous when not authenticated, and runs the
// idempotent getOrCreateUser mutation on first authentication to onboard
// the household + default categories + restock list.
function AnonymousAuthGate() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn } = useAuthActions();
  const getOrCreateUser = useMutation(api.auth.getOrCreateUser);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !authStarted) {
      authStarted = true;
      void signIn("anonymous");
    }
  }, [isLoading, isAuthenticated, signIn]);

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