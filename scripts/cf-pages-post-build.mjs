/**
 * Cloudflare Pages post-build script.
 *
 * Cloudflare Pages expects:
 *   - Static assets  → pages_build_output_dir (dist/client)
 *   - SSR Worker     → dist/client/_worker.js  (Fetch Handler format)
 *
 * TanStack Start v1.168 outputs:
 *   - dist/client/   → static assets
 *   - dist/server/server.js → SSR worker (already exports `default { fetch() }`)
 *
 * This script copies dist/server/server.js → dist/client/_worker.js
 * and writes dist/client/_routes.json to serve static assets directly
 * without hitting the Worker, improving performance.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// Only run during Cloudflare Pages builds
if (process.env.CF_PAGES !== "1") {
  console.log("[cf-pages-post-build] Skipping (not a CF Pages build).");
  process.exit(0);
}

const serverBundle = path.join(root, "dist", "server", "server.js");
const workerDest = path.join(root, "dist", "client", "_worker.js");
const routesDest = path.join(root, "dist", "client", "_routes.json");

// Copy server bundle → _worker.js
if (!fs.existsSync(serverBundle)) {
  console.error("[cf-pages-post-build] ERROR: dist/server/server.js not found.");
  process.exit(1);
}

// Copy all server assets alongside _worker.js so dynamic imports resolve
const serverAssetsDir = path.join(root, "dist", "server", "assets");
const workerAssetsDir = path.join(root, "dist", "client", "server-assets");

if (fs.existsSync(serverAssetsDir)) {
  fs.mkdirSync(workerAssetsDir, { recursive: true });
  for (const file of fs.readdirSync(serverAssetsDir)) {
    fs.copyFileSync(
      path.join(serverAssetsDir, file),
      path.join(workerAssetsDir, file)
    );
  }
  console.log("[cf-pages-post-build] Copied server assets → dist/client/server-assets/");
}

// Rewrite import paths in server.js to point to server-assets/
let workerContent = fs.readFileSync(serverBundle, "utf8");
workerContent = workerContent.replace(/\.\/assets\//g, "./server-assets/");
fs.writeFileSync(workerDest, workerContent);
console.log("[cf-pages-post-build] Wrote dist/client/_worker.js");

// Write _routes.json — tell CF Pages which paths go to Worker vs static
// All paths → Worker (the Worker itself serves static assets from __STATIC_CONTENT)
const routes = {
  version: 1,
  include: ["/*"],
  exclude: ["/assets/*"],
};
fs.writeFileSync(routesDest, JSON.stringify(routes, null, 2));
console.log("[cf-pages-post-build] Wrote dist/client/_routes.json");

console.log("[cf-pages-post-build] Done.");
