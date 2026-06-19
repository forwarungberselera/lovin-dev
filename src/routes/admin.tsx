import { createFileRoute, Link } from "@tanstack/react-router";
import { useLovinConfig, DEFAULT_CONFIG, type LinkItem, type IconName } from "@/lib/lovin-config";
import { ICONS, ICON_NAMES } from "@/lib/lovin-icons";
import { Trash2, Plus, ArrowUp, ArrowDown, RotateCcw, Eye } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin · Lovin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const [cfg, setCfg] = useLovinConfig();

  const update = (patch: Partial<typeof cfg>) => setCfg({ ...cfg, ...patch });

  const updateLink = (id: string, patch: Partial<LinkItem>) =>
    setCfg({ ...cfg, links: cfg.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  const removeLink = (id: string) =>
    setCfg({ ...cfg, links: cfg.links.filter((l) => l.id !== id) });

  const addLink = () =>
    setCfg({
      ...cfg,
      links: [
        ...cfg.links,
        { id: crypto.randomUUID(), label: "Link Baru", sub: "", href: "#", icon: "Link" },
      ],
    });

  const move = (id: string, dir: -1 | 1) => {
    const idx = cfg.links.findIndex((l) => l.id === id);
    if (idx < 0) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= cfg.links.length) return;
    const next = [...cfg.links];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    setCfg({ ...cfg, links: next });
  };

  const reset = () => {
    if (confirm("Reset semua kostumisasi ke default?")) setCfg(DEFAULT_CONFIG);
  };

  return (
    <main className="min-h-screen w-full bg-background px-5 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Admin Lovin 🦥</h1>
            <p className="text-sm text-muted-foreground">Kostumisasi halaman bio kamu.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-secondary"
            >
              <Eye className="h-4 w-4" /> Lihat
            </Link>
            <button
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-secondary"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
        </div>

        <section className="mb-8 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold">Profil</h2>
          <div className="grid gap-4">
            <Field label="Judul / Nama">
              <input value={cfg.title} onChange={(e) => update({ title: e.target.value })} className="lv-input" />
            </Field>
            <Field label="Tagline">
              <input value={cfg.tagline} onChange={(e) => update({ tagline: e.target.value })} className="lv-input" />
            </Field>
            <Field label="Badge (kosongkan untuk sembunyikan)">
              <input value={cfg.badge} onChange={(e) => update({ badge: e.target.value })} className="lv-input" />
            </Field>
            <Field label="Footer">
              <input value={cfg.footer} onChange={(e) => update({ footer: e.target.value })} className="lv-input" />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Links</h2>
            <button
              onClick={addLink}
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </div>

          <ul className="flex flex-col gap-4">
            {cfg.links.map((link, i) => {
              const Icon = ICONS[link.icon] ?? ICONS.Link;
              return (
                <li key={link.id} className="rounded-xl border border-border bg-background p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Icon className="h-4 w-4" />
                      <span>#{i + 1}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <IconBtn onClick={() => move(link.id, -1)} disabled={i === 0}>
                        <ArrowUp className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn onClick={() => move(link.id, 1)} disabled={i === cfg.links.length - 1}>
                        <ArrowDown className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn onClick={() => removeLink(link.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </IconBtn>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Label">
                      <input value={link.label} onChange={(e) => updateLink(link.id, { label: e.target.value })} className="lv-input" />
                    </Field>
                    <Field label="Icon">
                      <select
                        value={link.icon}
                        onChange={(e) => updateLink(link.id, { icon: e.target.value as IconName })}
                        className="lv-input"
                      >
                        {ICON_NAMES.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Subtitle">
                      <input value={link.sub ?? ""} onChange={(e) => updateLink(link.id, { sub: e.target.value })} className="lv-input" />
                    </Field>
                    <Field label="URL">
                      <input
                        value={link.href}
                        onChange={(e) => updateLink(link.id, { href: e.target.value })}
                        placeholder="https://..."
                        className="lv-input"
                      />
                    </Field>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Perubahan tersimpan otomatis di browser kamu. Akses halaman ini lewat <code>/admin</code>.
        </p>
      </div>

      <style>{`
        .lv-input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid hsl(var(--border));
          background: hsl(var(--background));
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          color: hsl(var(--foreground));
          outline: none;
          transition: border-color 0.15s;
        }
        .lv-input:focus { border-color: var(--leaf); }
      `}</style>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function IconBtn({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-md border border-border bg-card p-1.5 text-muted-foreground hover:bg-secondary disabled:opacity-30"
    >
      {children}
    </button>
  );
}
