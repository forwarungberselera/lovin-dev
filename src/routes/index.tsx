import { createFileRoute } from "@tanstack/react-router";
import sloth from "@/assets/sloth.png";
import { Leaf, ExternalLink, TrendingUp } from "lucide-react";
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
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <Leaf className="absolute top-10 left-6 h-8 w-8 text-[color:var(--leaf)] opacity-30 animate-sway" />
      <Leaf className="absolute top-28 right-8 h-5 w-5 text-[color:var(--leaf)] opacity-25 animate-float-slow" style={{ animationDelay: "1.2s" }} />
      <Leaf className="absolute top-60 left-4 h-6 w-6 text-[color:var(--leaf)] opacity-20 animate-drift" style={{ animationDelay: "2s" }} />
      <Leaf className="absolute bottom-32 left-8 h-9 w-9 text-[color:var(--leaf)] opacity-20 animate-sway" style={{ animationDelay: "0.7s" }} />
      <Leaf className="absolute bottom-48 right-10 h-6 w-6 text-[color:var(--leaf)] opacity-25 animate-float-slow" style={{ animationDelay: "3s" }} />
      <Leaf className="absolute top-80 right-4 h-4 w-4 text-[color:var(--leaf)] opacity-15 animate-drift" style={{ animationDelay: "1.5s" }} />
    </div>
  );
}

// Animated entrance for link cards
function LinkCard({
  id, label, sub, href, icon, highlight, clicks, showStats, index,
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
  const Icon = ICONS[icon as keyof typeof ICONS] ?? ICONS.Link;

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 60);
    return () => clearTimeout(t);
  }, [index]);

  const handleClick = () => {
    if (href && href !== "#") {
      recordClickFn({ data: { linkId: id } }).catch(() => {});
      setClicked(true);
      setTimeout(() => setClicked(false), 600);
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
          "group relative flex items-center gap-4 rounded-2xl border px-4 py-4 transition-all duration-300",
          "hover:-translate-y-1 hover:shadow-leaf",
          clicked ? "scale-[0.98]" : "",
          highlight
            ? "border-[color:var(--leaf)]/60 bg-gradient-to-r from-[color:var(--leaf)]/10 to-[color:var(--sunset)]/10 shadow-leaf"
            : "border-border bg-card shadow-soft hover:border-[color:var(--leaf)]/40",
        ].join(" ")}
      >
        {/* Highlight indicator */}
        {highlight && (
          <span className="absolute top-2 right-3 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--leaf)] opacity-70">
            ✦ featured
          </span>
        )}

        {/* Icon */}
        <span
          className={[
            "grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-all duration-300",
            "group-hover:scale-110 group-hover:rotate-[-6deg]",
            highlight
              ? "bg-[color:var(--leaf)]/20 text-[color:var(--leaf)]"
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
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-[color:var(--leaf)] opacity-70">
              <TrendingUp className="h-2.5 w-2.5" />
              {clicks} klik
            </span>
          )}
        </span>

        {/* Arrow */}
        <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-300 group-hover:text-[color:var(--leaf)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    </li>
  );
}

function Lovin() {
  const cfg = useLovinConfig();
  const [imgError, setImgError] = useState(false);
  const totalClicks = cfg.links.reduce((sum, l) => sum + (l.clicks ?? 0), 0);

  return (
    <main className="relative min-h-screen w-full">
      <Leaves />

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
            <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-[color:var(--leaf)] ring-2 ring-background shadow-sm" aria-label="Online" />
          </div>
        </div>

        {/* Name & tagline */}
        <h1 className="text-4xl font-medium text-foreground tracking-tight">{cfg.title}</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground leading-relaxed max-w-xs">
          {cfg.tagline}
        </p>

        {/* Badge & stats row */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {cfg.badge && (
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary/80 px-3 py-1 text-xs font-medium text-secondary-foreground backdrop-blur-sm border border-border/50">
              <span className="h-2 w-2 rounded-full bg-[color:var(--leaf)] animate-pulse" />
              {cfg.badge}
            </div>
          )}
          {totalClicks > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary/60 px-3 py-1 text-xs text-muted-foreground border border-border/50">
              <TrendingUp className="h-3 w-3" />
              {totalClicks} total klik
            </div>
          )}
        </div>

        {/* Links */}
        <ul className="mt-8 flex w-full flex-col gap-3">
          {/* Featured/highlighted links first */}
          {[...cfg.links]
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

        {/* Footer */}
        <footer className="mt-16 flex flex-col items-center gap-2 text-center">
          <div className="h-px w-16 bg-border/60 rounded-full" />
          <p className="text-xs text-muted-foreground/70">
            {cfg.footer} · © {new Date().getFullYear()} {cfg.title}
          </p>
        </footer>
      </div>
    </main>
  );
}
