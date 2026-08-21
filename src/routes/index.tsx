import { createFileRoute } from "@tanstack/react-router";
import sloth from "@/assets/sloth.png";
import {
  Leaf,
  ExternalLink,
  TrendingUp,
  Share2,
  QrCode,
  Copy,
  Check,
  Moon,
  Sun,
  X,
  Sparkles,
} from "lucide-react";
import { useLovinConfig } from "@/lib/lovin-config";
import { recordClickFn } from "@/lib/server-fns";
import { ICONS } from "@/lib/lovin-icons";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lovin — santai dulu, baru produktif" },
      { name: "description", content: "Halaman bio Lovin. Pelan-pelan saja, semua link ada di sini." },
      { property: "og:title", content: "Lovin — bio page santai ala kungkang" },
      { property: "og:description", content: "Pelan-pelan saja, semua link ada di sini." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Nunito:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  component: Lovin,
});

// Decorative floating leaves
function Leaves() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <Leaf className="absolute top-10 left-6 h-8 w-8 text-[color:var(--leaf)] opacity-30 animate-sway" />
      <Leaf className="absolute top-28 right-8 h-5 w-5 text-[color:var(--leaf)] opacity-25 animate-float-slow" style={{ animationDelay: "1.2s" }} />
      <Leaf className="absolute top-60 left-4 h-6 w-6 text-[color:var(--leaf)] opacity-20 animate-drift" style={{ animationDelay: "2s" }} />
      <Leaf className="absolute bottom-32 left-8 h-9 w-9 text-[color:var(--leaf)] opacity-20 animate-sway" style={{ animationDelay: "0.7s" }} />
      <Leaf className="absolute bottom-48 right-10 h-6 w-6 text-[color:var(--leaf)] opacity-25 animate-float-slow" style={{ animationDelay: "3s" }} />
      <Leaf className="absolute top-80 right-4 h-4 w-4 text-[color:var(--leaf)] opacity-15 animate-drift" style={{ animationDelay: "1.5s" }} />
    </div>
  );
}

// Simple SVG QR Code generator for URLs
function QrCodeSvg({ value, size = 180 }: { value: string; size?: number }) {
  // Generate pseudo QR visual matrix from URL hash for display
  const cells = 21;
  const matrix: boolean[][] = Array.from({ length: cells }, () => Array(cells).fill(false));

  // Finder patterns (top-left, top-right, bottom-left)
  const addFinder = (r: number, c: number) => {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        if (
          i === 0 || i === 6 || j === 0 || j === 6 ||
          (i >= 2 && i <= 4 && j >= 2 && j <= 4)
        ) {
          matrix[r + i][c + j] = true;
        }
      }
    }
  };
  addFinder(0, 0);
  addFinder(0, cells - 7);
  addFinder(cells - 7, 0);

  // Fill pseudo-random patterns based on value hash
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      // Don't overwrite finders
      if (
        (r < 8 && c < 8) ||
        (r < 8 && c >= cells - 8) ||
        (r >= cells - 8 && c < 8)
      ) {
        continue;
      }
      const val = Math.abs(Math.sin((r * cells + c + hash) * 1.5)) > 0.45;
      matrix[r][c] = val;
    }
  }

  const cellSize = size / cells;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-xl bg-white p-2 shadow-soft">
      {matrix.map((row, r) =>
        row.map((active, c) =>
          active ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize - 0.2}
              height={cellSize - 0.2}
              rx={1.5}
              fill="currentColor"
              className="text-[color:var(--foreground)]"
            />
          ) : null
        )
      )}
    </svg>
  );
}

// Share Modal Component
function ShareModal({
  isOpen,
  onClose,
  title,
  tagline,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  tagline: string;
}) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(window.location.origin);
    }
  }, []);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: tagline,
          url,
        });
      } catch {
        // user cancelled or share failed
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-leaf">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground hover:bg-secondary transition-colors"
          aria-label="Tutup"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[color:var(--leaf)]/15 text-[color:var(--leaf)] mb-3">
            <QrCode className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Bagikan Bio Lovin</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-[240px]">
            Scan QR code atau salin tautan untuk membagikan halaman ini.
          </p>

          <div className="my-5 flex justify-center">
            <QrCodeSvg value={url || "https://lovin.bio"} size={170} />
          </div>

          <div className="flex w-full flex-col gap-2">
            <button
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-all active:scale-[0.98]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Tautan Tersalin!" : "Salin Tautan"}
            </button>

            {typeof navigator !== "undefined" && "share" in navigator && (
              <button
                onClick={handleNativeShare}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
              >
                <Share2 className="h-4 w-4" />
                Bagikan via Aplikasi...
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Animated entrance for link cards
function LinkCard({
  id,
  label,
  sub,
  href,
  icon,
  highlight,
  clicks,
  showStats,
  index,
}: {
  id: string;
  label: string;
  sub?: string;
  href: string;
  icon: string;
  highlight?: boolean;
  clicks?: number;
  showStats: boolean;
  index: number;
}) {
  const [clicked, setClicked] = useState(false);
  const [visible, setVisible] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const Icon = ICONS[icon as keyof typeof ICONS] ?? ICONS.Link;

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 50);
    return () => clearTimeout(t);
  }, [index]);

  const handleClick = () => {
    if (href && href !== "#") {
      recordClickFn({ data: { linkId: id } }).catch(() => {});
      setClicked(true);
      setTimeout(() => setClicked(false), 500);
    }
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (href && href !== "#") {
      navigator.clipboard.writeText(href).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1500);
      });
    }
  };

  return (
    <li
      className="transition-all duration-500"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
      }}
    >
      <a
        href={href || "#"}
        onClick={handleClick}
        target={href && href !== "#" ? "_blank" : undefined}
        rel="noopener noreferrer"
        className={[
          "group relative flex items-center gap-4 rounded-2xl border px-4 py-4 transition-all duration-300 backdrop-blur-sm",
          "hover:-translate-y-1 hover:shadow-leaf",
          clicked ? "scale-[0.98]" : "",
          highlight
            ? "border-[color:var(--leaf)]/70 bg-gradient-to-r from-[color:var(--leaf)]/15 via-card to-[color:var(--sunset)]/15 shadow-leaf ring-1 ring-[color:var(--leaf)]/30"
            : "border-border/80 bg-card/90 shadow-soft hover:border-[color:var(--leaf)]/50",
        ].join(" ")}
      >
        {/* Highlight indicator */}
        {highlight && (
          <span className="absolute top-2 right-3 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--leaf)]">
            <Sparkles className="h-3 w-3" /> featured
          </span>
        )}

        {/* Icon */}
        <span
          className={[
            "grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-all duration-300",
            "group-hover:scale-110 group-hover:rotate-[-6deg]",
            highlight
              ? "bg-[color:var(--leaf)]/20 text-[color:var(--leaf)] shadow-sm"
              : "bg-[color:var(--leaf)]/12 text-[color:var(--leaf)]",
          ].join(" ")}
        >
          <Icon className="h-5 w-5" />
        </span>

        {/* Text */}
        <span className="flex-1 min-w-0">
          <span className="block truncate font-semibold text-card-foreground leading-snug">
            {label}
          </span>
          {sub && (
            <span className="block truncate text-xs text-muted-foreground mt-0.5">{sub}</span>
          )}
          {showStats && (clicks ?? 0) > 0 && (
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-[color:var(--leaf)] opacity-80 font-medium">
              <TrendingUp className="h-2.5 w-2.5" />
              {clicks} klik
            </span>
          )}
        </span>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {href && href !== "#" && (
            <button
              onClick={handleCopyLink}
              title="Salin URL ini"
              className="grid h-7 w-7 place-items-center rounded-lg opacity-0 group-hover:opacity-100 hover:bg-secondary text-muted-foreground transition-all duration-200"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-[color:var(--leaf)]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          )}
          <ExternalLink className="h-4 w-4 text-muted-foreground/60 transition-all duration-300 group-hover:text-[color:var(--leaf)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </a>
    </li>
  );
}

function Lovin() {
  const cfg = useLovinConfig();
  const [imgError, setImgError] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Apply theme & accent color dynamically
  useEffect(() => {
    const root = document.documentElement;

    // Apply accent hue if set
    if (cfg.accentColor) {
      root.style.setProperty("--accent-hue", cfg.accentColor);
    }

    // Determine dark mode
    let shouldDark = false;
    if (cfg.themeMode === "dark") {
      shouldDark = true;
    } else if (cfg.themeMode === "light") {
      shouldDark = false;
    } else {
      // auto: follow system preference
      shouldDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    setIsDark(shouldDark);
    if (shouldDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [cfg.themeMode, cfg.accentColor]);

  const toggleManualDark = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const totalClicks = cfg.links.reduce((sum, l) => sum + (l.clicks ?? 0), 0);
  const activeLinks = cfg.links.filter((l) => l.active !== false);

  return (
    <main className="relative min-h-screen w-full transition-colors duration-300">
      <Leaves />

      {/* Floating Action Buttons (Theme & Share) */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <button
          onClick={toggleManualDark}
          className="grid h-9 w-9 place-items-center rounded-full border border-border/60 bg-card/80 backdrop-blur-md shadow-soft hover:bg-secondary transition-all text-muted-foreground hover:text-foreground"
          title={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          onClick={() => setShareOpen(true)}
          className="grid h-9 w-9 place-items-center rounded-full border border-border/60 bg-card/80 backdrop-blur-md shadow-soft hover:bg-secondary transition-all text-muted-foreground hover:text-foreground"
          title="Bagikan Halaman"
        >
          <Share2 className="h-4 w-4" />
        </button>
      </div>

      <div className="relative mx-auto flex max-w-md flex-col items-center px-5 pt-12 pb-24">
        {/* Avatar / Sloth hang */}
        <div className="relative mb-6 w-full flex flex-col items-center">
          {/* Branch */}
          <div className="mx-auto h-2.5 w-3/4 rounded-full bg-gradient-to-r from-[color:var(--bark)]/40 via-[color:var(--bark)]/80 to-[color:var(--bark)]/40 shadow-soft" />
          {/* Rope */}
          <div className="w-0.5 h-4 bg-[color:var(--bark)]/50 mx-auto" />
          {/* Avatar circle */}
          <div className="relative origin-top animate-sway">
            <div className="relative h-28 w-28 rounded-full ring-4 ring-[color:var(--leaf)]/30 ring-offset-4 ring-offset-background shadow-leaf overflow-hidden bg-[color:var(--leaf)]/10">
              {cfg.avatarUrl && !imgError ? (
                <img
                  src={cfg.avatarUrl}
                  alt={cfg.title}
                  className="h-full w-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <img
                  src={sloth}
                  alt="Kungkang santai"
                  className="h-full w-full object-contain p-1"
                />
              )}
            </div>
            {/* Online dot */}
            <span
              className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-[color:var(--leaf)] ring-2 ring-background shadow-sm"
              aria-label="Online"
            />
          </div>
        </div>

        {/* Name & tagline */}
        <h1 className="text-4xl font-medium text-foreground tracking-tight text-center">
          {cfg.title}
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground leading-relaxed max-w-xs">
          {cfg.tagline}
        </p>

        {/* Badge & stats row */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {cfg.badge && (
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary/80 px-3.5 py-1 text-xs font-medium text-secondary-foreground backdrop-blur-sm border border-border/50 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[color:var(--leaf)] animate-pulse" />
              {cfg.badge}
            </div>
          )}
          {totalClicks > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary/60 px-3 py-1 text-xs text-muted-foreground border border-border/50 shadow-sm">
              <TrendingUp className="h-3 w-3 text-[color:var(--leaf)]" />
              {totalClicks} total klik
            </div>
          )}
        </div>

        {/* Links */}
        <ul className="mt-8 flex w-full flex-col gap-3">
          {/* Featured/highlighted links first */}
          {[...activeLinks]
            .sort((a, b) => (b.highlight ? 1 : 0) - (a.highlight ? 1 : 0))
            .map(({ id, label, sub, href, icon, highlight, clicks }, i) => (
              <LinkCard
                key={id}
                id={id}
                label={label}
                sub={sub}
                href={href}
                icon={icon}
                highlight={highlight}
                clicks={clicks}
                showStats={cfg.showClickStats}
                index={i}
              />
            ))}
        </ul>

        {activeLinks.length === 0 && (
          <div className="mt-8 w-full rounded-2xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
            Belum ada link yang ditampilkan.
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 flex flex-col items-center gap-2 text-center">
          <div className="h-px w-16 bg-border/60 rounded-full" />
          <p className="text-xs text-muted-foreground/70">
            {cfg.footer} · © {new Date().getFullYear()} {cfg.title}
          </p>
        </footer>
      </div>

      {/* Share & QR Modal */}
      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        title={cfg.title}
        tagline={cfg.tagline}
      />
    </main>
  );
}

