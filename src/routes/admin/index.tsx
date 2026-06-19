import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useLovinConfig, DEFAULT_CONFIG, type LinkItem, type IconName, type ThemeMode } from "@/lib/lovin-config";
import { ICONS, ICON_NAMES } from "@/lib/lovin-icons";
import { logout, isAuthenticated, changePassword, checkPassword } from "@/lib/auth";
import {
  Trash2, Plus, ArrowUp, ArrowDown, RotateCcw, Eye,
  LogOut, Star, BarChart2, Settings, Link as LinkIcon,
  User, Palette, Save, ChevronDown, ChevronUp, Shield, KeyRound,
} from "lucide-react";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin · Lovin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminGuard,
});

function AdminGuard() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(false);
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate({ to: "/admin/login" });
    } else {
      setAuthed(true);
    }
  }, [navigate]);
  if (!authed) return null;
  return <Admin />;
}

type Tab = "profile" | "links" | "appearance" | "stats" | "security";

function Admin() {
  const [cfg, setCfg] = useLovinConfig();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [saved, setSaved] = useState(false);

  const update = (patch: Partial<typeof cfg>) => {
    setCfg({ ...cfg, ...patch });
    flashSaved();
  };

  const flashSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const updateLink = (id: string, patch: Partial<LinkItem>) =>
    setCfg({ ...cfg, links: cfg.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  const removeLink = (id: string) =>
    setCfg({ ...cfg, links: cfg.links.filter((l) => l.id !== id) });

  const addLink = () =>
    setCfg({
      ...cfg,
      links: [
        ...cfg.links,
        { id: crypto.randomUUID(), label: "Link Baru", sub: "", href: "#", icon: "Link", clicks: 0 },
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
    if (confirm("Reset semua ke default?")) setCfg(DEFAULT_CONFIG);
  };

  const handleLogout = () => {
    logout();
    navigate({ to: "/admin/login" });
  };

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profil", icon: <User className="h-4 w-4" /> },
    { id: "links", label: "Links", icon: <LinkIcon className="h-4 w-4" /> },
    { id: "appearance", label: "Tampilan", icon: <Palette className="h-4 w-4" /> },
    { id: "stats", label: "Statistik", icon: <BarChart2 className="h-4 w-4" /> },
    { id: "security", label: "Keamanan", icon: <Shield className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background" style={{ background: "var(--gradient-sky)" }}>
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-[color:var(--leaf)]/15 text-[color:var(--leaf)]">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground leading-none">Admin Panel</h1>
              <p className="text-xs text-muted-foreground mt-0.5">{cfg.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {saved && (
              <span className="flex items-center gap-1 rounded-lg bg-[color:var(--leaf)]/15 px-2.5 py-1 text-xs font-medium text-[color:var(--leaf)] animate-fade-in">
                <Save className="h-3 w-3" /> Tersimpan
              </span>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-secondary transition-colors"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-secondary transition-colors text-muted-foreground"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mx-auto max-w-3xl px-5">
          <div className="flex gap-1 overflow-x-auto pb-0 scrollbar-none">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={[
                  "flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-all duration-150",
                  activeTab === t.id
                    ? "border-[color:var(--leaf)] text-[color:var(--leaf)]"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-3xl px-5 py-8">
        {activeTab === "profile" && (
          <ProfileTab cfg={cfg} update={update} />
        )}
        {activeTab === "links" && (
          <LinksTab cfg={cfg} addLink={addLink} updateLink={updateLink} removeLink={removeLink} move={move} />
        )}
        {activeTab === "appearance" && (
          <AppearanceTab cfg={cfg} update={update} />
        )}
        {activeTab === "stats" && (
          <StatsTab cfg={cfg} update={update} />
        )}
        {activeTab === "security" && (
          <SecurityTab reset={reset} />
        )}
      </main>
    </div>
  );
}

// ─── Profile Tab ─────────────────────────────────────────────
function ProfileTab({ cfg, update }: { cfg: ReturnType<typeof useLovinConfig>[0]; update: (p: Partial<typeof cfg>) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Identitas" description="Nama, tagline, dan info yang tampil di bio.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama / Judul">
            <LvInput value={cfg.title} onChange={(v) => update({ title: v })} placeholder="Nama kamu" />
          </Field>
          <Field label="Badge (opsional)">
            <LvInput value={cfg.badge} onChange={(v) => update({ badge: v })} placeholder="mode: santuy" />
          </Field>
          <Field label="Tagline" className="sm:col-span-2">
            <LvInput value={cfg.tagline} onChange={(v) => update({ tagline: v })} placeholder="Satu kalimat tentang kamu" />
          </Field>
          <Field label="Teks Footer" className="sm:col-span-2">
            <LvInput value={cfg.footer} onChange={(v) => update({ footer: v })} placeholder="dibuat dengan ❤️" />
          </Field>
        </div>
      </SectionCard>

      <SectionCard title="Avatar" description="URL gambar profil. Biarkan kosong untuk pakai gambar default (kungkang).">
        <Field label="URL Gambar Avatar">
          <LvInput
            value={cfg.avatarUrl}
            onChange={(v) => update({ avatarUrl: v })}
            placeholder="https://contoh.com/foto.jpg"
          />
        </Field>
        {cfg.avatarUrl && (
          <div className="mt-3 flex items-center gap-3">
            <img
              src={cfg.avatarUrl}
              alt="Preview avatar"
              className="h-16 w-16 rounded-full object-cover ring-2 ring-[color:var(--leaf)]/30 ring-offset-2 ring-offset-card"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
            <p className="text-xs text-muted-foreground">Preview avatar kamu</p>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ─── Links Tab ───────────────────────────────────────────────
function LinksTab({
  cfg, addLink, updateLink, removeLink, move,
}: {
  cfg: ReturnType<typeof useLovinConfig>[0];
  addLink: () => void;
  updateLink: (id: string, patch: Partial<LinkItem>) => void;
  removeLink: (id: string) => void;
  move: (id: string, dir: -1 | 1) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Links ({cfg.links.length})</h2>
          <p className="text-xs text-muted-foreground">Klik item untuk expand dan edit.</p>
        </div>
        <button
          onClick={addLink}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity active:scale-95"
        >
          <Plus className="h-4 w-4" /> Tambah Link
        </button>
      </div>

      <ul className="flex flex-col gap-3">
        {cfg.links.map((link, i) => {
          const Icon = ICONS[link.icon] ?? ICONS.Link;
          const isOpen = expandedId === link.id;
          return (
            <li key={link.id} className={[
              "rounded-2xl border transition-all duration-200",
              link.highlight ? "border-[color:var(--leaf)]/50 bg-[color:var(--leaf)]/5" : "border-border bg-card",
            ].join(" ")}>
              {/* Collapsed header */}
              <div
                className="flex cursor-pointer items-center gap-3 px-4 py-3"
                onClick={() => setExpandedId(isOpen ? null : link.id)}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color:var(--leaf)]/12 text-[color:var(--leaf)]">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{link.label || "—"}</p>
                  <p className="truncate text-xs text-muted-foreground">{link.href || "belum ada URL"}</p>
                </div>
                <div className="flex items-center gap-1">
                  {link.highlight && <Star className="h-3.5 w-3.5 text-[color:var(--leaf)]" fill="currentColor" />}
                  <span className="text-xs text-muted-foreground/60">#{i + 1}</span>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </div>
              </div>

              {/* Expanded editor */}
              {isOpen && (
                <div className="border-t border-border/60 px-4 pb-4 pt-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Label">
                      <LvInput value={link.label} onChange={(v) => updateLink(link.id, { label: v })} placeholder="Nama link" />
                    </Field>
                    <Field label="Icon">
                      <select
                        value={link.icon}
                        onChange={(e) => updateLink(link.id, { icon: e.target.value as IconName })}
                        className="lv-input"
                      >
                        {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </Field>
                    <Field label="Subtitle">
                      <LvInput value={link.sub ?? ""} onChange={(v) => updateLink(link.id, { sub: v })} placeholder="Deskripsi singkat" />
                    </Field>
                    <Field label="URL">
                      <LvInput value={link.href} onChange={(v) => updateLink(link.id, { href: v })} placeholder="https://..." />
                    </Field>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
                      <input
                        type="checkbox"
                        checked={!!link.highlight}
                        onChange={(e) => updateLink(link.id, { highlight: e.target.checked })}
                        className="h-3.5 w-3.5 accent-[color:var(--leaf)] rounded"
                      />
                      <Star className="h-3 w-3 text-[color:var(--leaf)]" />
                      Tampilkan sebagai Featured
                    </label>
                    <div className="flex items-center gap-1.5">
                      <IconBtn onClick={() => move(link.id, -1)} disabled={i === 0} title="Naik">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => move(link.id, 1)} disabled={i === cfg.links.length - 1} title="Turun">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => { removeLink(link.id); setExpandedId(null); }} title="Hapus" variant="danger">
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {cfg.links.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          Belum ada link. Klik "Tambah Link" untuk mulai.
        </div>
      )}
    </div>
  );
}

// ─── Appearance Tab ───────────────────────────────────────────
const ACCENT_PRESETS = [
  { label: "Daun Hijau", hue: "150" },
  { label: "Lautan Biru", hue: "220" },
  { label: "Ungu Lavender", hue: "280" },
  { label: "Merah Mawar", hue: "10" },
  { label: "Oranye Sunset", hue: "50" },
  { label: "Teal Sejuk", hue: "180" },
];

function AppearanceTab({ cfg, update }: { cfg: ReturnType<typeof useLovinConfig>[0]; update: (p: Partial<typeof cfg>) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Mode Warna" description="Pilih tema tampilan halaman.">
        <div className="grid grid-cols-3 gap-2">
          {(["light", "dark", "auto"] as ThemeMode[]).map((m) => (
            <button
              key={m}
              onClick={() => update({ themeMode: m })}
              className={[
                "rounded-xl border py-3 text-sm font-medium capitalize transition-all",
                cfg.themeMode === m
                  ? "border-[color:var(--leaf)] bg-[color:var(--leaf)]/10 text-[color:var(--leaf)]"
                  : "border-border bg-card text-muted-foreground hover:border-[color:var(--leaf)]/40",
              ].join(" ")}
            >
              {m === "light" ? "☀️ Terang" : m === "dark" ? "🌙 Gelap" : "🔄 Otomatis"}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Warna Aksen" description="Warna utama untuk link, ikon, dan elemen interaktif.">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ACCENT_PRESETS.map((p) => (
            <button
              key={p.hue}
              onClick={() => update({ accentColor: p.hue })}
              title={p.label}
              className={[
                "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all",
                cfg.accentColor === p.hue
                  ? "border-foreground/40 ring-2 ring-foreground/20"
                  : "border-border hover:border-foreground/20",
              ].join(" ")}
            >
              <span
                className="h-7 w-7 rounded-full shadow-sm"
                style={{ background: `oklch(0.62 0.14 ${p.hue})` }}
              />
              <span className="text-[10px] text-muted-foreground leading-tight text-center">{p.label}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground/70">
          ℹ️ Perubahan warna aksen akan langsung terlihat setelah refresh.
        </p>
      </SectionCard>
    </div>
  );
}

// ─── Stats Tab ────────────────────────────────────────────────
function StatsTab({ cfg, update }: { cfg: ReturnType<typeof useLovinConfig>[0]; update: (p: Partial<typeof cfg>) => void }) {
  const totalClicks = cfg.links.reduce((s, l) => s + (l.clicks ?? 0), 0);
  const sorted = [...cfg.links].sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0));
  const maxClicks = Math.max(1, sorted[0]?.clicks ?? 0);

  return (
    <div className="flex flex-col gap-5">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Total Klik" value={totalClicks} icon="🖱️" />
        <StatCard label="Total Link" value={cfg.links.length} icon="🔗" />
        <StatCard label="Link Aktif" value={cfg.links.filter((l) => l.href && l.href !== "#").length} icon="✅" className="sm:col-span-1 col-span-2 sm:col-auto" />
      </div>

      {/* Toggle show stats on public page */}
      <SectionCard title="Tampilkan Statistik" description="Tampilkan jumlah klik di bawah setiap link pada halaman publik.">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-sm text-foreground">Tampilkan klik di halaman utama</span>
          <button
            role="switch"
            aria-checked={cfg.showClickStats}
            onClick={() => update({ showClickStats: !cfg.showClickStats })}
            className={[
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200",
              cfg.showClickStats ? "bg-[color:var(--leaf)]" : "bg-muted",
            ].join(" ")}
          >
            <span className={[
              "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
              cfg.showClickStats ? "translate-x-6" : "translate-x-1",
            ].join(" ")} />
          </button>
        </label>
      </SectionCard>

      {/* Bar chart */}
      <SectionCard title="Klik per Link" description="Distribusi klik pada setiap link.">
        {totalClicks === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">Belum ada data klik.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {sorted.map((link) => {
              const Icon = ICONS[link.icon] ?? ICONS.Link;
              const pct = ((link.clicks ?? 0) / maxClicks) * 100;
              return (
                <li key={link.id} className="flex items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[color:var(--leaf)]/12 text-[color:var(--leaf)]">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="truncate text-xs font-medium text-foreground">{link.label}</span>
                      <span className="ml-2 shrink-0 text-xs font-semibold text-[color:var(--leaf)]">{link.clicks ?? 0}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[color:var(--leaf)] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

function StatCard({ label, value, icon, className = "" }: { label: string; value: number; icon: string; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-4 shadow-soft ${className}`}>
      <p className="text-2xl">{icon}</p>
      <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

// ─── Security Tab ─────────────────────────────────────────────
function SecurityTab({ reset }: { reset: () => void }) {
  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleChange = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!checkPassword(current)) {
      setMsg({ type: "err", text: "Password saat ini salah." });
      return;
    }
    if (newPass.length < 6) {
      setMsg({ type: "err", text: "Password baru minimal 6 karakter." });
      return;
    }
    if (newPass !== confirm) {
      setMsg({ type: "err", text: "Konfirmasi password tidak cocok." });
      return;
    }
    changePassword(newPass);
    setCurrent(""); setNewPass(""); setConfirm("");
    setMsg({ type: "ok", text: "Password berhasil diganti! Gunakan password baru saat login berikutnya." });
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Ganti Password" description="Ubah password login admin.">
        <form onSubmit={handleChange} className="flex flex-col gap-3">
          <Field label="Password Saat Ini">
            <LvInput type="password" value={current} onChange={setCurrent} placeholder="••••••••" />
          </Field>
          <Field label="Password Baru">
            <LvInput type="password" value={newPass} onChange={setNewPass} placeholder="Min. 6 karakter" />
          </Field>
          <Field label="Konfirmasi Password Baru">
            <LvInput type="password" value={confirm} onChange={setConfirm} placeholder="••••••••" />
          </Field>
          {msg && (
            <div className={`rounded-xl px-3 py-2 text-xs ${msg.type === "ok" ? "bg-[color:var(--leaf)]/15 text-[color:var(--leaf)]" : "bg-destructive/10 text-destructive"}`}>
              {msg.text}
            </div>
          )}
          <button
            type="submit"
            disabled={!current || !newPass || !confirm}
            className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <KeyRound className="h-4 w-4" /> Simpan Password Baru
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Reset Data" description="Kembalikan semua konfigurasi ke default bawaan.">
        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/20 transition-colors"
        >
          <RotateCcw className="h-4 w-4" /> Reset ke Default
        </button>
        <p className="mt-2 text-xs text-muted-foreground">Tindakan ini tidak bisa dibatalkan.</p>
      </SectionCard>
    </div>
  );
}

// ─── Shared UI Components ─────────────────────────────────────
function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
      {children}
    </label>
  );
}

function LvInput({
  value, onChange, placeholder, type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="lv-input"
    />
  );
}

function IconBtn({
  children, onClick, disabled, title, variant = "default",
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  variant?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={[
        "rounded-lg border p-1.5 transition-colors disabled:opacity-30",
        variant === "danger"
          ? "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20"
          : "border-border bg-card text-muted-foreground hover:bg-secondary",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

// Global styles for lv-input (injected once)
if (typeof document !== "undefined") {
  const id = "lv-admin-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      .lv-input {
        width: 100%;
        border-radius: 0.75rem;
        border: 1px solid var(--color-input);
        background: var(--color-background);
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        color: var(--color-foreground);
        outline: none;
        transition: border-color 0.15s, box-shadow 0.15s;
      }
      .lv-input:focus {
        border-color: var(--leaf);
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--leaf) 20%, transparent);
      }
      .scrollbar-none::-webkit-scrollbar { display: none; }
      .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
    `;
    document.head.appendChild(s);
  }
}
