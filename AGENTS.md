# Lovin Dev — Agent Notes

This project uses **TanStack Start** (SSR), **TailwindCSS v4**, and **Bun** as the package manager.

## Stack
- Framework: TanStack Start + TanStack Router (file-based routing)
- Styling: TailwindCSS v4 via `@tailwindcss/vite`
- UI: shadcn/ui (Radix primitives)
- Runtime: Bun

## Deploy targets
- **Vercel**: detected automatically via `tanstackStart()` plugin + Nitro preset
- **Cloudflare Pages**: add `@cloudflare/vite-plugin` to `vite.config.ts` and configure `wrangler.toml`

## Key files
- `vite.config.ts` — build config (no external wrappers)
- `src/server.ts` — custom SSR entry, handles catastrophic h3 errors gracefully
- `src/routes/__root.tsx` — root shell, meta tags, error boundary
- `src/lib/redis.ts` — Upstash Redis client (server-side only)
- `src/lib/server-fns.ts` — TanStack Start server functions: getConfig, saveConfigFn, loginFn, changePasswordFn, recordClickFn
- `src/lib/lovin-config.ts` — config types, local cache helpers, useLovinConfig (public), useAdminConfig (admin with auto-save)
- `src/lib/auth.ts` — client session token helpers (token stored in sessionStorage, verified server-side via Redis)
- `src/routes/index.tsx` — public bio page (fetches config from server)
- `src/routes/admin/index.tsx` — admin panel at `/admin` (server-verified token, auto-saves to Redis)
- `src/routes/admin/login.tsx` — login page at `/admin/login` (calls loginFn server function)

## Environment variables
Required in `.env` (local) and in Vercel/Cloudflare Pages settings:
- `UPSTASH_REDIS_REST_URL` — from Upstash dashboard
- `UPSTASH_REDIS_REST_TOKEN` — from Upstash dashboard

See `.env.example` for setup instructions.
