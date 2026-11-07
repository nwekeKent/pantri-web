import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { registerSW } from "virtual:pwa-register";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { toast } from "sonner";

import "./index.css";
import { Toaster } from "@/components/ui/sonner";
import { OfflineCacheIdentity } from "@/components/providers/offline-cache-identity";
import { convex } from "./convex";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

const updateServiceWorker: (reloadPage?: boolean) => Promise<void> = registerSW({
  immediate: true,
  onNeedRefresh() {
    toast("Update available", {
      description: "Save your work, then update Pantri.",
      duration: Number.POSITIVE_INFINITY,
      action: {
        label: "Update",
        onClick: () => void updateServiceWorker(true),
      },
    });
  },
});

// Create a new router instance
const router = createRouter({
  routeTree,
  scrollRestoration: true,
});

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// Render the app
const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <ConvexAuthProvider client={convex}>
        <OfflineCacheIdentity>
          {/* Wraps the Toaster too, so toasts follow the app's light/dark
              theme rather than the OS setting. */}
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
            <MotionConfig reducedMotion="user">
              <RouterProvider router={router} />
              <Toaster />
            </MotionConfig>
          </ThemeProvider>
        </OfflineCacheIdentity>
      </ConvexAuthProvider>
    </StrictMode>,
  );
}
