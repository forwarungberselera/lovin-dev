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
  | "Linkedin";

export type LinkItem = {
  id: string;
  label: string;
  sub?: string;
  href: string;
  icon: IconName;
};

export type LovinConfig = {
  title: string;
  tagline: string;
  badge: string;
  footer: string;
  links: LinkItem[];
};

export const DEFAULT_CONFIG: LovinConfig = {
  title: "Lovin",
  tagline: "pelan-pelan saja · semua link ada di sini 🦥",
  badge: "mode: santuy",
  footer: "dibuat dengan banyak rebahan",
  links: [
    { id: "1", label: "Instagram", sub: "@lovin.slow", href: "#", icon: "Instagram" },
    { id: "2", label: "Twitter", sub: "cuit-cuit santai", href: "#", icon: "Twitter" },
    { id: "3", label: "YouTube", sub: "video lambat tapi pasti", href: "#", icon: "Youtube" },
    { id: "4", label: "Playlist Rebahan", sub: "untuk sore yang malas", href: "#", icon: "Music" },
    { id: "5", label: "Traktir Kopi", sub: "buat begadang, eh, tidur", href: "#", icon: "Coffee" },
    { id: "6", label: "Email Saya", sub: "balas dalam 3–5 hari kerja 🦥", href: "#", icon: "Mail" },
  ],
};

const STORAGE_KEY = "lovin-config-v1";

export function loadConfig(): LovinConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<LovinConfig>;
    return { ...DEFAULT_CONFIG, ...parsed, links: parsed.links ?? DEFAULT_CONFIG.links };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: LovinConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  window.dispatchEvent(new CustomEvent("lovin-config-change"));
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
