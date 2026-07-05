import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  server: {
    port: 5001,
  },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: [
      // More specific first — vite matches longest prefix.
      { find: "@/convex", replacement: path.resolve(__dirname, "./convex") },
      { find: "@", replacement: path.resolve(__dirname, "./src") },
    ],
  },
});
