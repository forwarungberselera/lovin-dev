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
- `src/lib/lovin-config.ts` — user-configurable linktree data (localStorage), includes click tracking & theme config
- `src/lib/auth.ts` — client-side session auth (sessionStorage, 8h expiry, lockout after 5 fails)
- `src/lib/lovin-icons.tsx` — icon map including custom SVGs (TikTok, WhatsApp, etc.)
- `src/routes/index.tsx` — public bio page
- `src/routes/admin/index.tsx` — admin panel at `/admin` (requires login, 5-tab UI)
- `src/routes/admin/login.tsx` — login page at `/admin/login` (default pass: admin123)
