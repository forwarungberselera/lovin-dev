import { createFileRoute } from "@tanstack/react-router";
import sloth from "@/assets/sloth.png";
import { Instagram, Twitter, Youtube, Music, Coffee, Mail, Leaf } from "lucide-react";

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

type LinkItem = {
  label: string;
  sub?: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const links: LinkItem[] = [
  { label: "Instagram", sub: "@lovin.slow", href: "#", icon: Instagram },
  { label: "Twitter", sub: "cuit-cuit santai", href: "#", icon: Twitter },
  { label: "YouTube", sub: "video lambat tapi pasti", href: "#", icon: Youtube },
  { label: "Playlist Rebahan", sub: "untuk sore yang malas", href: "#", icon: Music },
  { label: "Traktir Kopi", sub: "buat begadang, eh, tidur", href: "#", icon: Coffee },
  { label: "Email Saya", sub: "balas dalam 3–5 hari kerja 🦥", href: "#", icon: Mail },
];

function Leaves() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <Leaf className="absolute top-10 left-6 h-8 w-8 text-[color:var(--leaf)] opacity-40 animate-sway" />
      <Leaf className="absolute top-32 right-8 h-6 w-6 text-[color:var(--leaf)] opacity-30 animate-float-slow" />
      <Leaf className="absolute bottom-24 left-10 h-10 w-10 text-[color:var(--leaf)] opacity-25 animate-drift" />
      <Leaf className="absolute bottom-40 right-12 h-7 w-7 text-[color:var(--leaf)] opacity-35 animate-sway" />
    </div>
  );
}

function Lovin() {
  return (
    <main className="relative min-h-screen w-full">
      <Leaves />

      <div className="relative mx-auto flex max-w-md flex-col items-center px-5 pt-14 pb-20">
        {/* Branch + sloth */}
        <div className="relative mb-6 w-full">
          <div className="mx-auto h-2 w-4/5 rounded-full bg-[color:var(--bark)]/70 shadow-soft" />
          <div className="flex justify-center -mt-1">
            <div className="origin-top animate-sway">
              <img
                src={sloth}
                alt="Kungkang santai bergelantungan"
                className="h-40 w-40 object-contain drop-shadow-[0_12px_18px_rgba(74,55,40,0.25)]"
              />
            </div>
          </div>
        </div>

        <h1 className="text-5xl text-foreground">Lovin</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          pelan-pelan saja · semua link ada di sini 🦥
        </p>

        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
          <span className="h-2 w-2 rounded-full bg-[color:var(--leaf)]" />
          mode: santuy
        </div>

        <ul className="mt-10 flex w-full flex-col gap-3">
          {links.map(({ label, sub, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                className="group flex items-center gap-4 rounded-2xl border border-border bg-card px-4 py-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-leaf hover:border-[color:var(--leaf)]/50"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[color:var(--leaf)]/15 text-[color:var(--leaf)] transition-transform group-hover:rotate-[-6deg]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-card-foreground">{label}</span>
                  {sub && <span className="block text-xs text-muted-foreground">{sub}</span>}
                </span>
                <span className="text-muted-foreground transition-transform group-hover:translate-x-1">→</span>
              </a>
            </li>
          ))}
        </ul>

        <footer className="mt-14 text-center text-xs text-muted-foreground">
          dibuat dengan banyak rebahan · © {new Date().getFullYear()} Lovin
        </footer>
      </div>
    </main>
  );
}
