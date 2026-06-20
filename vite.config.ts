import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Preset detection:
//   - Cloudflare Pages sets CF_PAGES=1 automatically in its build environment.
//   - Vercel sets VERCEL=1 automatically in its build environment.
//   - Locally defaults to "node" (for `vite dev` / `vite preview`).
const serverPreset =
  process.env["CF_PAGES"] === "1"
    ? "cloudflare-pages"
    : process.env["VERCEL"] === "1"
      ? "vercel"
      : "node";

export default defineConfig({
  plugins: [
    tanstackStart({
      server: {
        entry: "server",
        preset: serverPreset,
      },
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "@tanstack/react-router"],
  },
});
