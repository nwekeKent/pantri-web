import { useEffect } from "react";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { createRootRoute, Outlet, ScrollRestoration, useLocation } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

// Provision a household only after an authenticated user enters the app.
function AuthBootstrapGate() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const getOrCreateUser = useMutation(api.auth.getOrCreateUser);
  const location = useLocation();
  const isAppRoute =
    location.pathname === "/app" || location.pathname.startsWith("/app/");

  useEffect(() => {
    if (!isLoading && isAuthenticated && isAppRoute) {
      void getOrCreateUser({});
    }
  }, [getOrCreateUser, isAppRoute, isAuthenticated, isLoading]);

  return null;
}

export const Route = createRootRoute({
  component: () => (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthBootstrapGate />
      <Outlet />
      <ScrollRestoration />
      {import.meta.env.DEV && <TanStackRouterDevtools />}
    </ThemeProvider>
  ),
});
