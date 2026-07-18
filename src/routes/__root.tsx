import { useEffect } from "react";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { createRootRoute, Outlet, useLocation } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { useMutation } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

// Runs the idempotent user bootstrap once a real authenticated session exists.
// Skip /join so first-time invitees can accept an invite before getting an
// automatically-created household.
function AuthBootstrapGate() {
  const { isAuthenticated } = useConvexAuth();
  const getOrCreateUser = useMutation(api.auth.getOrCreateUser);
  const location = useLocation();
  const isJoinRoute = location.pathname === "/join";

  useEffect(() => {
    if (isAuthenticated && !isJoinRoute) {
      void getOrCreateUser({});
    }
  }, [isAuthenticated, isJoinRoute, getOrCreateUser]);

  return null;
}

export const Route = createRootRoute({
  component: () => (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthBootstrapGate />
      <Outlet />
      {import.meta.env.DEV && <TanStackRouterDevtools />}
    </ThemeProvider>
  ),
});
