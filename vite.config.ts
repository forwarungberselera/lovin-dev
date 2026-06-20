import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Nitro preset is controlled via the NITRO_PRESET env var (read by Nitro internally).
// We set it here if not already set by the platform:
//   - Cloudflare Pages sets CF_PAGES=1 automatically → use "cloudflare-pages"
//   - Vercel sets VERCEL=1 automatically → use "vercel"
//   - Locally: leave unset so Nitro defaults to "node" for dev/preview
if (process.env["CF_PAGES"] === "1") {
  process.env["NITRO_PRESET"] = "cloudflare-pages";
} else if (process.env["VERCEL"] === "1") {
  process.env["NITRO_PRESET"] = "vercel";
}

export default defineConfig({
  plugins: [
    tanstackStart({
      server: {
        entry: "server",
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
