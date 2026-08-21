/**
 * Config types and client-side helpers.
 * Source of truth: Upstash Redis via server functions (src/lib/server-fns.ts).
 * localStorage is used only as a fast local cache to avoid flash on load.
 */

import { useEffect, useState, useCallback } from "react";

export type IconName =
  | "Instagram" | "Twitter" | "Youtube" | "Music" | "Coffee" | "Mail"
  | "Link" | "Heart" | "Globe" | "Github" | "Facebook" | "Linkedin"
  | "Tiktok" | "Whatsapp" | "Telegram" | "Discord" | "Twitch"
  | "Pinterest" | "Snapchat" | "Store" | "Spotify" | "Headphones"
  | "Book" | "Camera" | "Film" | "Sparkles" | "Location"
  | "Phone" | "Portfolio" | "Share" | "Calendar" | "Gift" | "Flame";

export type LinkItem = {
  id: string;
  label: string;
  sub?: string;
  href: string;
  icon: IconName;
  clicks?: number;
  highlight?: boolean;
  active?: boolean;
};


export type ThemeMode = "light" | "dark" | "auto";

export type LovinConfig = {
  title: string;
  tagline: string;
  badge: string;
  footer: string;
  avatarUrl: string;
  themeMode: ThemeMode;
  accentColor: string;
  showClickStats: boolean;
  links: LinkItem[];
};

export const DEFAULT_CONFIG: LovinConfig = {
  title: "Lovin",
  tagline: "pelan-pelan saja · semua link ada di sini 🦥",
  badge: "mode: santuy",
  footer: "dibuat dengan banyak rebahan",
  avatarUrl: "",
  themeMode: "auto",
  accentColor: "150",
  showClickStats: false,
  links: [
    { id: "1", label: "Instagram",       sub: "@lovin.slow",              href: "#", icon: "Instagram", clicks: 0 },
    { id: "2", label: "Twitter",          sub: "cuit-cuit santai",         href: "#", icon: "Twitter",   clicks: 0 },
    { id: "3", label: "YouTube",          sub: "video lambat tapi pasti",  href: "#", icon: "Youtube",   clicks: 0 },
    { id: "4", label: "Playlist Rebahan", sub: "untuk sore yang malas",    href: "#", icon: "Music",     clicks: 0 },
    { id: "5", label: "Traktir Kopi",     sub: "buat begadang, eh, tidur", href: "#", icon: "Coffee",    clicks: 0 },
    { id: "6", label: "Email Saya",       sub: "balas dalam 3–5 hari 🦥",  href: "#", icon: "Mail",      clicks: 0 },
  ],
};

// ─── Local cache (fast initial render) ───────────────────────
const CACHE_KEY = "lovin-config-cache-v3";

export function readCache(): LovinConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...(JSON.parse(raw) as Partial<LovinConfig>) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function writeCache(cfg: LovinConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CACHE_KEY, JSON.stringify(cfg));
}

// ─── Auth token (client session) ─────────────────────────────
const TOKEN_KEY = "lovin-admin-token";

export function getAuthToken(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(TOKEN_KEY) ?? "";
}

export function setAuthToken(token: string) {
  if (typeof window === "undefined") return;
  if (token) {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    window.sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function clearAuthToken() {
  setAuthToken("");
}

// ─── Public hook: reads config (SSR-safe) ────────────────────
/**
 * useLovinConfig — fetches config from server on mount, returns cached value instantly.
 * For read-only use on the public page.
 */
export function useLovinConfig(): LovinConfig {
  const [cfg, setCfg] = useState<LovinConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    // Show cache immediately while fetching
    setCfg(readCache());

    // Fetch fresh from server
    import("./server-fns").then(({ getConfig }) => {
      getConfig().then((fresh) => {
        setCfg(fresh);
        writeCache(fresh);
      }).catch(console.error);
    });
  }, []);

  return cfg;
}

// ─── Admin hook: read + write config ─────────────────────────
export type UseAdminConfig = {
  cfg: LovinConfig;
  loading: boolean;
  saving: boolean;
  error: string | null;
  setCfg: (c: LovinConfig) => void;
  saveNow: () => Promise<boolean>;
  refresh: () => Promise<void>;
};

export function useAdminConfig(): UseAdminConfig {
  const [cfg, setCfgState] = useState<LovinConfig>(readCache);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<LovinConfig | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { getConfig } = await import("./server-fns");
      const fresh = await getConfig();
      setCfgState(fresh);
      writeCache(fresh);
    } catch (e) {
      setError("Gagal memuat konfigurasi dari server.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  // Debounced auto-save when cfg changes
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => { setPending(cfg); }, 800);
    return () => clearTimeout(t);
  }, [cfg, loading]);

  useEffect(() => {
    if (!pending) return;
    let cancelled = false;
    (async () => {
      setSaving(true);
      try {
        const { saveConfigFn } = await import("./server-fns");
        const res = await saveConfigFn({ data: { config: pending, token: getAuthToken() } });
        if (!cancelled) {
          if (!res.ok) setError(res.error ?? "Gagal menyimpan.");
          else { writeCache(pending); setError(null); }
        }
      } catch (e) {
        if (!cancelled) setError("Gagal menyimpan ke server.");
        console.error(e);
      } finally {
        if (!cancelled) setSaving(false);
      }
      setPending(null);
    })();
    return () => { cancelled = true; };
  }, [pending]);

  const setCfg = useCallback((c: LovinConfig) => {
    setCfgState(c);
    writeCache(c); // optimistic local update
  }, []);

  const saveNow = useCallback(async (): Promise<boolean> => {
    setSaving(true);
    try {
      const { saveConfigFn } = await import("./server-fns");
      const res = await saveConfigFn({ data: { config: cfg, token: getAuthToken() } });
      if (res.ok) { writeCache(cfg); setError(null); return true; }
      setError(res.error ?? "Gagal menyimpan.");
      return false;
    } catch (e) {
      setError("Gagal menyimpan ke server.");
      console.error(e);
      return false;
    } finally {
      setSaving(false);
    }
  }, [cfg]);

  return { cfg, loading, saving, error, setCfg, saveNow, refresh };
}
