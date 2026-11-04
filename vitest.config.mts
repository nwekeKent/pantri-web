import path from "node:path";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so tests don't load the router/PWA plugins.
export default defineConfig({
  resolve: {
    alias: {
      "@/convex": path.resolve(import.meta.dirname, "convex"),
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  test: {
    include: ["convex/**/*.test.ts", "src/**/*.test.ts"],
    // Convex function tests opt into edge-runtime per file.
    environment: "node",
    server: { deps: { inline: ["convex-test"] } },
  },
});
