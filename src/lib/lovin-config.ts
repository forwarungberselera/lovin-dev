import { useEffect, useState } from "react";

export type IconName =
  | "Instagram"
  | "Twitter"
  | "Youtube"
  | "Music"
  | "Coffee"
  | "Mail"
  | "Link"
  | "Heart"
  | "Globe"
  | "Github"
  | "Facebook"
  | "Linkedin"
  | "Tiktok"
  | "Whatsapp"
  | "Telegram"
  | "Discord"
  | "Twitch"
  | "Pinterest"
  | "Snapchat"
  | "Store";

export type LinkItem = {
  id: string;
  label: string;
  sub?: string;
  href: string;
  icon: IconName;
  clicks?: number;
  highlight?: boolean; // pin/highlight a link
};

export type ThemeMode = "light" | "dark" | "auto";

export type LovinConfig = {
  title: string;
  tagline: string;
  badge: string;
  footer: string;
  avatarUrl: string;
  themeMode: ThemeMode;
  accentColor: string; // oklch hue value e.g. "150"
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
    { id: "1", label: "Instagram", sub: "@lovin.slow", href: "#", icon: "Instagram", clicks: 0 },
    { id: "2", label: "Twitter", sub: "cuit-cuit santai", href: "#", icon: "Twitter", clicks: 0 },
    { id: "3", label: "YouTube", sub: "video lambat tapi pasti", href: "#", icon: "Youtube", clicks: 0 },
    { id: "4", label: "Playlist Rebahan", sub: "untuk sore yang malas", href: "#", icon: "Music", clicks: 0 },
    { id: "5", label: "Traktir Kopi", sub: "buat begadang, eh, tidur", href: "#", icon: "Coffee", clicks: 0 },
    { id: "6", label: "Email Saya", sub: "balas dalam 3–5 hari kerja 🦥", href: "#", icon: "Mail", clicks: 0 },
  ],
};

const STORAGE_KEY = "lovin-config-v2";

export function loadConfig(): LovinConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<LovinConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      links: (parsed.links ?? DEFAULT_CONFIG.links).map((l) => ({
        clicks: 0,
        ...l,
      })),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: LovinConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  window.dispatchEvent(new CustomEvent("lovin-config-change"));
}

export function recordClick(id: string) {
  const cfg = loadConfig();
  const updated = {
    ...cfg,
    links: cfg.links.map((l) =>
      l.id === id ? { ...l, clicks: (l.clicks ?? 0) + 1 } : l,
    ),
  };
  saveConfig(updated);
}

export function useLovinConfig(): [LovinConfig, (c: LovinConfig) => void] {
  const [cfg, setCfg] = useState<LovinConfig>(DEFAULT_CONFIG);
  useEffect(() => {
    setCfg(loadConfig());
    const onChange = () => setCfg(loadConfig());
    window.addEventListener("lovin-config-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("lovin-config-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  const update = (c: LovinConfig) => {
    setCfg(c);
    saveConfig(c);
  };
  return [cfg, update];
}
