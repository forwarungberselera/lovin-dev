/**
 * TanStack Start server functions — run exclusively on the server.
 * These replace the old localStorage-based config + auth.
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRedis, KEYS } from "./redis";
import { DEFAULT_CONFIG, type LovinConfig } from "./lovin-config";

// ─── Zod schema ──────────────────────────────────────────────
const LinkItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  sub: z.string().optional(),
  href: z.string(),
  icon: z.string(),
  clicks: z.number().optional().default(0),
  highlight: z.boolean().optional(),
  active: z.boolean().optional(),
});


const ConfigSchema = z.object({
  title: z.string(),
  tagline: z.string(),
  badge: z.string(),
  footer: z.string(),
  avatarUrl: z.string(),
  themeMode: z.enum(["light", "dark", "auto"]),
  accentColor: z.string(),
  showClickStats: z.boolean(),
  links: z.array(LinkItemSchema),
});

// ─── Get config ───────────────────────────────────────────────
export const getConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<LovinConfig> => {
    try {
      const redis = getRedis();
      const raw = await redis.get<LovinConfig>(KEYS.config);
      if (!raw) return DEFAULT_CONFIG;
      const parsed = ConfigSchema.safeParse(raw);
      if (!parsed.success) return DEFAULT_CONFIG;
      return parsed.data as LovinConfig;
    } catch (err) {
      console.error("[getConfig]", err);
      return DEFAULT_CONFIG;
    }
  }
);

// ─── Save config (auth-protected) ────────────────────────────
export const saveConfigFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      config: ConfigSchema,
      token: z.string(),
    })
  )
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    try {
      if (!(await verifyToken(data.token))) {
        return { ok: false, error: "Unauthorized" };
      }
      const redis = getRedis();
      await redis.set(KEYS.config, JSON.stringify(data.config));
      return { ok: true };
    } catch (err) {
      console.error("[saveConfigFn]", err);
      return { ok: false, error: "Server error" };
    }
  });

// ─── Record a link click (public, no auth) ───────────────────
export const recordClickFn = createServerFn({ method: "POST" })
  .validator(z.object({ linkId: z.string() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      const redis = getRedis();
      const raw = await redis.get<LovinConfig>(KEYS.config);
      if (!raw) return;
      const cfg = ConfigSchema.safeParse(raw);
      if (!cfg.success) return;
      const updated = {
        ...cfg.data,
        links: cfg.data.links.map((l) =>
          l.id === data.linkId ? { ...l, clicks: (l.clicks ?? 0) + 1 } : l
        ),
      } as unknown as LovinConfig;
      await redis.set(KEYS.config, JSON.stringify(updated));

    } catch (err) {
      console.error("[recordClickFn]", err);
    }
  });

// ─── Auth: verify password ────────────────────────────────────
export const loginFn = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string() }))
  .handler(async ({ data }): Promise<{ ok: boolean; token?: string }> => {
    try {
      const redis = getRedis();
      const storedHash = await redis.get<string>(KEYS.passHash);
      const hash = hashPassword(data.password);

      // If no password stored yet, accept default "admin123"
      const expectedHash = storedHash ?? hashPassword("admin123");

      if (hash !== expectedHash) {
        return { ok: false };
      }

      // Issue a simple signed token: base64(timestamp + ":" + HMAC-like)
      const token = issueToken();
      // Store active token in Redis with 8h TTL
      await redis.set(`lovin:token:${token}`, "1", { ex: 8 * 60 * 60 });
      return { ok: true, token };
    } catch (err) {
      console.error("[loginFn]", err);
      return { ok: false };
    }
  });

// ─── Auth: change password ────────────────────────────────────
export const changePasswordFn = createServerFn({ method: "POST" })
  .validator(z.object({ currentPassword: z.string(), newPassword: z.string(), token: z.string() }))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    try {
      if (!(await verifyToken(data.token))) {
        return { ok: false, error: "Unauthorized" };
      }
      const redis = getRedis();
      const storedHash = await redis.get<string>(KEYS.passHash);
      const expectedHash = storedHash ?? hashPassword("admin123");

      if (hashPassword(data.currentPassword) !== expectedHash) {
        return { ok: false, error: "Password saat ini salah." };
      }
      if (data.newPassword.length < 6) {
        return { ok: false, error: "Password baru minimal 6 karakter." };
      }

      await redis.set(KEYS.passHash, hashPassword(data.newPassword));
      return { ok: true };
    } catch (err) {
      console.error("[changePasswordFn]", err);
      return { ok: false, error: "Server error" };
    }
  });

// ─── Auth: verify token (server-only helper) ─────────────────
export const verifyTokenFn = createServerFn({ method: "POST" })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }): Promise<boolean> => {
    return verifyToken(data.token);
  });

// ─── System status helper ────────────────────────────────────
export const getSystemStatusFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ isRedisConfigured: boolean; timestamp: number }> => {
    const { isRedisConfigured } = await import("./redis");
    return {
      isRedisConfigured: isRedisConfigured(),
      timestamp: Date.now(),
    };
  }
);

// ─── Internal helpers ─────────────────────────────────────────
function hashPassword(password: string): string {
  // Base64 hash consistent with project migration
  try {
    return btoa(unescape(encodeURIComponent(password)));
  } catch {
    return Buffer.from(password).toString("base64");
  }
}

function issueToken(): string {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyToken(token: string): Promise<boolean> {
  if (!token) return false;
  try {
    const redis = getRedis();
    const val = await redis.get(`lovin:token:${token}`);
    return val === "1";
  } catch {
    return false;
  }
}

