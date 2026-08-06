import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { registerSW } from "virtual:pwa-register";

import "./index.css";
import { Toaster } from "@/components/ui/sonner";
import { OfflineCacheIdentity } from "@/components/providers/offline-cache-identity";
import { convex } from "./convex";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

registerSW({ immediate: true });

// Create a new router instance
const router = createRouter({ routeTree });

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
          <RouterProvider router={router} />
          <Toaster />
        </OfflineCacheIdentity>
      </ConvexAuthProvider>
    </StrictMode>,
  );
}
