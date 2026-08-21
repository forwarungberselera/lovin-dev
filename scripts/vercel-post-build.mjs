import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

if (process.env.VERCEL !== "1") {
  console.log("[vercel-post-build] Skipping (not a Vercel build).");
  process.exit(0);
}

const vercelOutputDir = path.join(root, ".vercel", "output");
const staticDir = path.join(vercelOutputDir, "static");
const funcDir = path.join(vercelOutputDir, "functions", "ssr.func");

// 1. Ensure directories exist
fs.mkdirSync(staticDir, { recursive: true });
fs.mkdirSync(funcDir, { recursive: true });

// 2. Copy static client assets
const clientDist = path.join(root, "dist", "client");
if (fs.existsSync(clientDist)) {
  fs.cpSync(clientDist, staticDir, { recursive: true });
  console.log("[vercel-post-build] Copied dist/client -> .vercel/output/static");
}

// 3. Setup Serverless Function wrapper for SSR
const serverBundle = path.join(root, "dist", "server", "server.js");
const serverAssets = path.join(root, "dist", "server", "assets");

if (fs.existsSync(serverAssets)) {
  const funcAssets = path.join(funcDir, "assets");
  fs.cpSync(serverAssets, funcAssets, { recursive: true });
}

// Write .vc-config.json for nodejs runtime
const vcConfig = {
  runtime: "nodejs22.x",
  handler: "index.mjs",
  launcherType: "Nodejs",
};
fs.writeFileSync(path.join(funcDir, ".vc-config.json"), JSON.stringify(vcConfig, null, 2));

// Write handler entry point for Vercel Node Serverless Function
const handlerCode = `
import serverEntry from "./server.js";

export default async function handler(req, res) {
  try {
    const protocol = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
    const url = new URL(req.url, \`\${protocol}://\${host}\`);

    const headers = new Headers();
    for (const [key, val] of Object.entries(req.headers)) {
      if (val !== undefined) {
        if (Array.isArray(val)) {
          for (const v of val) headers.append(key, v);
        } else {
          headers.set(key, val);
        }
      }
    }

    let body = undefined;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks);
    }

    const request = new Request(url.toString(), {
      method: req.method,
      headers,
      body,
    });

    const response = await serverEntry.fetch(request, process.env, {});

    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    const arrayBuffer = await response.arrayBuffer();
    res.end(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error("Vercel SSR Handler Error:", err);
    res.statusCode = 500;
    res.setHeader("content-type", "text/plain");
    res.end("Internal Server Error");
  }
}
`;

fs.writeFileSync(path.join(funcDir, "index.mjs"), handlerCode);
if (fs.existsSync(serverBundle)) {
  fs.copyFileSync(serverBundle, path.join(funcDir, "server.js"));
}

// 4. Write config.json for routing
const configJson = {
  version: 3,
  routes: [
    {
      src: "/assets/(.*)",
      dest: "/assets/$1",
    },
    {
      handle: "filesystem",
    },
    {
      src: "/(.*)",
      dest: "ssr",
    },
  ],
};
fs.writeFileSync(path.join(vercelOutputDir, "config.json"), JSON.stringify(configJson, null, 2));

console.log("[vercel-post-build] Vercel Build Output API v3 configured successfully.");
