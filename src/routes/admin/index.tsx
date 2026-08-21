import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  useAdminConfig,
  DEFAULT_CONFIG,
  type LinkItem,
  type IconName,
  type ThemeMode,
} from "@/lib/lovin-config";
import { ICONS, ICON_CATEGORIES } from "@/lib/lovin-icons";
import { logout, isAuthenticated } from "@/lib/auth";
import { changePasswordFn, verifyTokenFn, getSystemStatusFn } from "@/lib/server-fns";
import { getAuthToken } from "@/lib/lovin-config";
import {
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Eye,
  LogOut,
  Star,
  BarChart2,
  Settings,
  Link as LinkIcon,
  User,
  Palette,
  Save,
  ChevronDown,
  ChevronUp,
  Shield,
  KeyRound,
  Loader2,
  AlertCircle,
  RefreshCw,
  Search,
  Check,
  X,
  Sparkles,
  Smartphone,
  ExternalLink,
  Copy,
  EyeOff,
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
      return;
    }
    verifyTokenFn({ data: { token: getAuthToken() } })
      .then((valid) => {
        if (!valid) {
          logout();
          navigate({ to: "/admin/login" });
        } else {
          setAuthed(true);
        }
      })
      .catch(() => {
        setAuthed(isAuthenticated());
      });
  }, [navigate]);

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return <Admin />;
}

type Tab = "profile" | "links" | "appearance" | "stats" | "security";

// ─── Searchable Icon Picker Modal ──────────────────────────────
function IconPickerModal({
  isOpen,
  onClose,
  selectedIcon,
  onSelect,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedIcon: IconName;
  onSelect: (icon: IconName) => void;
}) {
  const [search, setSearch] = useState("");

  if (!isOpen) return null;

  const filteredCategories = ICON_CATEGORIES.map((cat) => ({
    name: cat.name,
    icons: cat.icons.filter((icon) =>
      icon.toLowerCase().includes(search.toLowerCase().trim())
    ),
  })).filter((cat) => cat.icons.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-3xl border border-border bg-card shadow-leaf">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[color:var(--leaf)]" />
            <h3 className="text-base font-semibold text-foreground">Pilih Ikon Link</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Box */}
        <div className="p-4 border-b border-border/40">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ikon (misal: Instagram, Spotify, Mail)..."
              className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[color:var(--leaf)] focus:ring-2 focus:ring-[color:var(--leaf)]/20"
            />
          </div>
        </div>

        {/* Icon Grid */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {filteredCategories.map((cat) => (
            <div key={cat.name}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                {cat.name}
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                {cat.icons.map((iconName) => {
                  const IconComp = ICONS[iconName] ?? ICONS.Link;
                  const isSelected = selectedIcon === iconName;
                  return (
                    <button
                      key={iconName}
                      onClick={() => {
                        onSelect(iconName);
                        onClose();
                      }}
                      className={[
                        "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all text-center",
                        isSelected
                          ? "border-[color:var(--leaf)] bg-[color:var(--leaf)]/15 text-[color:var(--leaf)] ring-2 ring-[color:var(--leaf)]/30 font-semibold"
                          : "border-border bg-card/60 hover:bg-secondary text-foreground hover:border-[color:var(--leaf)]/40",
                      ].join(" ")}
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-[color:var(--leaf)]/10 text-[color:var(--leaf)]">
                        <IconComp className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] truncate w-full leading-tight">{iconName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {filteredCategories.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Tidak ada ikon yang cocok dengan kata kunci "{search}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Live Phone Mockup Preview Component ───────────────────────
function PhonePreview({ cfg }: { cfg: ReturnType<typeof useAdminConfig>["cfg"] }) {
  const activeLinks = cfg.links.filter((l) => l.active !== false);

  return (
    <div className="sticky top-20 hidden lg:block w-80 shrink-0">
      <div className="rounded-[40px] border-4 border-foreground/15 bg-background p-3 shadow-2xl ring-1 ring-border/50">
        {/* Notch */}
        <div className="mx-auto mb-2 h-4 w-28 rounded-full bg-foreground/10" />

        {/* Screen Content */}
        <div className="relative min-h-[540px] max-h-[580px] overflow-y-auto rounded-[32px] border border-border/40 bg-gradient-to-b from-background via-card/50 to-background p-4 text-center">
          {/* Avatar */}
          <div className="mx-auto mb-3 h-16 w-16 rounded-full ring-2 ring-[color:var(--leaf)]/40 overflow-hidden bg-secondary shadow-sm flex items-center justify-center">
            {cfg.avatarUrl ? (
              <img src={cfg.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xl">🦥</span>
            )}
          </div>

          <h3 className="text-sm font-semibold text-foreground truncate">{cfg.title || "Nama Kamu"}</h3>
          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{cfg.tagline || "Tagline kamu"}</p>

          {cfg.badge && (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary/80 px-2.5 py-0.5 text-[9px] font-medium text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--leaf)]" />
              {cfg.badge}
            </div>
          )}

          {/* Links list in phone */}
          <div className="mt-4 flex flex-col gap-2 text-left">
            {activeLinks.map((link) => {
              const Icon = ICONS[link.icon] ?? ICONS.Link;
              return (
                <div
                  key={link.id}
                  className={[
                    "flex items-center gap-2.5 rounded-xl border p-2.5 transition-all text-xs",
                    link.highlight
                      ? "border-[color:var(--leaf)]/60 bg-[color:var(--leaf)]/10 font-semibold"
                      : "border-border bg-card",
                  ].join(" ")}
                >
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-[color:var(--leaf)]/15 text-[color:var(--leaf)] shrink-0">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-foreground text-[11px] font-medium leading-none">{link.label || "Link"}</p>
                    {link.sub && <p className="truncate text-[9px] text-muted-foreground mt-0.5">{link.sub}</p>}
                  </div>
                  <ExternalLink className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                </div>
              );
            })}
            {activeLinks.length === 0 && (
              <div className="py-8 text-center text-[10px] text-muted-foreground">Belum ada link aktif</div>
            )}
          </div>

          <p className="mt-6 text-[9px] text-muted-foreground/60">{cfg.footer}</p>
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground flex items-center justify-center gap-1">
        <Smartphone className="h-3 w-3" /> Live Preview
      </p>
    </div>
  );
}

function Admin() {
  const { cfg, setCfg, loading, saving, error, saveNow, refresh } = useAdminConfig();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [redisConfigured, setRedisConfigured] = useState<boolean | null>(null);

  // Check redis connection mode
  useEffect(() => {
    getSystemStatusFn()
      .then((res) => setRedisConfigured(res.isRedisConfigured))
      .catch(() => setRedisConfigured(false));
  }, []);

  const update = (patch: Partial<typeof cfg>) => setCfg({ ...cfg, ...patch });

  const updateLink = (id: string, patch: Partial<LinkItem>) =>
    setCfg({ ...cfg, links: cfg.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  const removeLink = (id: string) =>
    setCfg({ ...cfg, links: cfg.links.filter((l) => l.id !== id) });

  const duplicateLink = (id: string) => {
    const target = cfg.links.find((l) => l.id === id);
    if (!target) return;
    const copy: LinkItem = {
      ...target,
      id: crypto.randomUUID(),
      label: `${target.label} (Salinan)`,
      clicks: 0,
    };
    setCfg({ ...cfg, links: [...cfg.links, copy] });
  };

  const addLink = () =>
    setCfg({
      ...cfg,
      links: [
        ...cfg.links,
        {
          id: crypto.randomUUID(),
          label: "Link Baru",
          sub: "",
          href: "#",
          icon: "Link",
          clicks: 0,
          active: true,
        },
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

  const reset = async () => {
    if (!confirm("Reset semua pengaturan & link ke konfigurasi default?")) return;
    setCfg(DEFAULT_CONFIG);
    await saveNow();
  };

  const handleLogout = () => {
    logout();
    navigate({ to: "/admin/login" });
  };

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profil", icon: <User className="h-4 w-4" /> },
    { id: "links", label: `Links (${cfg.links.length})`, icon: <LinkIcon className="h-4 w-4" /> },
    { id: "appearance", label: "Tampilan", icon: <Palette className="h-4 w-4" /> },
    { id: "stats", label: "Statistik", icon: <BarChart2 className="h-4 w-4" /> },
    { id: "security", label: "Keamanan", icon: <Shield className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-sky)" }}>
      {/* Top Navbar Header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-[color:var(--leaf)]/15 text-[color:var(--leaf)]">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground leading-none">Admin Panel Lovin</h1>
              <p className="text-xs text-muted-foreground mt-0.5">{cfg.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Auto save badge indicator */}
            {saving && (
              <span className="flex items-center gap-1.5 rounded-lg bg-secondary/80 px-2.5 py-1 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Menyimpan...
              </span>
            )}
            {!saving && !error && !loading && (
              <span className="flex items-center gap-1 rounded-lg bg-[color:var(--leaf)]/12 px-2.5 py-1 text-xs font-medium text-[color:var(--leaf)]">
                <Save className="h-3 w-3" /> Tersimpan
              </span>
            )}
            {error && (
              <span className="flex items-center gap-1 rounded-lg bg-destructive/10 px-2.5 py-1 text-xs text-destructive">
                <AlertCircle className="h-3 w-3" /> Error
              </span>
            )}

            <button
              onClick={() => refresh()}
              title="Muat ulang dari server"
              className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card hover:bg-secondary transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
            </button>

            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors"
            >
              <Eye className="h-3.5 w-3.5" /> Buka Bio
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex gap-1 overflow-x-auto scrollbar-none">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={[
                  "flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-xs font-medium transition-all duration-150",
                  activeTab === t.id
                    ? "border-[color:var(--leaf)] text-[color:var(--leaf)] font-semibold"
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

      {/* Notice if in In-memory fallback mode */}
      {redisConfigured === false && (
        <div className="mx-auto max-w-6xl px-5 pt-4">
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              <strong>Mode In-Memory Aktif:</strong> Upstash Redis belum dikonfigurasi di environment variables. Data tersimpan di memori server dan localStorage lokal browser.
            </span>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="mx-auto max-w-6xl px-5 py-16 flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-[color:var(--leaf)]" />
          <p className="text-sm">Memuat data konfigurasi...</p>
        </div>
      )}

      {/* Error banner */}
      {error && !loading && (
        <div className="mx-auto max-w-6xl px-5 pt-4">
          <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => refresh()} className="text-xs underline hover:no-underline font-medium">
              Coba lagi
            </button>
          </div>
        </div>
      )}

      {/* Main Content Workspace with Split Preview */}
      {!loading && (
        <main className="mx-auto max-w-6xl px-5 py-8">
          <div className="flex items-start gap-8">
            {/* Form Section */}
            <div className="flex-1 min-w-0">
              {activeTab === "profile" && <ProfileTab cfg={cfg} update={update} />}
              {activeTab === "links" && (
                <LinksTab
                  cfg={cfg}
                  addLink={addLink}
                  updateLink={updateLink}
                  removeLink={removeLink}
                  duplicateLink={duplicateLink}
                  move={move}
                />
              )}
              {activeTab === "appearance" && <AppearanceTab cfg={cfg} update={update} />}
              {activeTab === "stats" && <StatsTab cfg={cfg} update={update} refresh={refresh} />}
              {activeTab === "security" && <SecurityTab reset={reset} />}
            </div>

            {/* Live Phone Mockup Preview */}
            <PhonePreview cfg={cfg} />
          </div>
        </main>
      )}
    </div>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────
function ProfileTab({
  cfg,
  update,
}: {
  cfg: ReturnType<typeof useAdminConfig>["cfg"];
  update: (p: Partial<typeof cfg>) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Identitas Bio" description="Atur nama, tagline, dan footer yang tampil di bio.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama Profil / Judul">
            <LvInput value={cfg.title} onChange={(v) => update({ title: v })} placeholder="Nama kamu" />
          </Field>
          <Field label="Badge Status (opsional)">
            <LvInput value={cfg.badge} onChange={(v) => update({ badge: v })} placeholder="mode: santuy" />
          </Field>
          <Field label="Tagline / Bio Deskripsi" className="sm:col-span-2">
            <LvInput value={cfg.tagline} onChange={(v) => update({ tagline: v })} placeholder="Satu kalimat tentang kamu" />
          </Field>
          <Field label="Teks Footer" className="sm:col-span-2">
            <LvInput value={cfg.footer} onChange={(v) => update({ footer: v })} placeholder="dibuat dengan ❤️" />
          </Field>
        </div>
      </SectionCard>

      <SectionCard title="Foto Avatar" description="Masukkan URL gambar profil kamu. Kosongkan untuk pakai avatar kungkang default.">
        <Field label="URL Gambar Avatar">
          <LvInput value={cfg.avatarUrl} onChange={(v) => update({ avatarUrl: v })} placeholder="https://domain.com/foto-profil.jpg" />
        </Field>
        {cfg.avatarUrl && (
          <div className="mt-4 flex items-center gap-3 p-3 rounded-2xl bg-secondary/40 border border-border/50">
            <img
              src={cfg.avatarUrl}
              alt="Preview"
              className="h-14 w-14 rounded-full object-cover ring-2 ring-[color:var(--leaf)]/40 ring-offset-2 ring-offset-card"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            <div>
              <p className="text-xs font-medium text-foreground">Avatar terhubung</p>
              <p className="text-[11px] text-muted-foreground">Gambar berhasil dimuat dan siap tampil di bio.</p>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ─── Links Tab ────────────────────────────────────────────────
function LinksTab({
  cfg,
  addLink,
  updateLink,
  removeLink,
  duplicateLink,
  move,
}: {
  cfg: ReturnType<typeof useAdminConfig>["cfg"];
  addLink: () => void;
  updateLink: (id: string, patch: Partial<LinkItem>) => void;
  removeLink: (id: string) => void;
  duplicateLink: (id: string) => void;
  move: (id: string, dir: -1 | 1) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pickingIconForId, setPickingIconForId] = useState<string | null>(null);

  const currentIconTarget = cfg.links.find((l) => l.id === pickingIconForId);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Daftar Link ({cfg.links.length})</h2>
          <p className="text-xs text-muted-foreground">Klik item untuk ubah judul, URL, ikon, atau urutan.</p>
        </div>
        <button
          onClick={addLink}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-all active:scale-95 shadow-sm"
        >
          <Plus className="h-4 w-4" /> Tambah Link
        </button>
      </div>

      <ul className="flex flex-col gap-3">
        {cfg.links.map((link, i) => {
          const Icon = ICONS[link.icon] ?? ICONS.Link;
          const isOpen = expandedId === link.id;
          const isHidden = link.active === false;

          return (
            <li
              key={link.id}
              className={[
                "rounded-2xl border transition-all duration-200",
                link.highlight
                  ? "border-[color:var(--leaf)]/60 bg-[color:var(--leaf)]/5 ring-1 ring-[color:var(--leaf)]/20"
                  : "border-border bg-card shadow-soft",
                isHidden ? "opacity-60 bg-muted/30" : "",
              ].join(" ")}
            >
              {/* Card Header Row */}
              <div
                className="flex cursor-pointer items-center gap-3 px-4 py-3.5 select-none"
                onClick={() => setExpandedId(isOpen ? null : link.id)}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color:var(--leaf)]/12 text-[color:var(--leaf)]">
                  <Icon className="h-5 w-5" />
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {link.label || "Tanpa Judul"}
                    </p>
                    {isHidden && (
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground font-medium">
                        disembunyikan
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground mt-0.5">
                    {link.href && link.href !== "#" ? link.href : "URL belum diatur"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {link.highlight && (
                    <span title="Featured Link" className="text-[color:var(--leaf)]">
                      <Star className="h-4 w-4 fill-current" />
                    </span>
                  )}
                  <span className="text-xs font-mono text-muted-foreground/60">#{i + 1}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>

              {/* Collapsible Edit Form */}
              {isOpen && (
                <div className="border-t border-border/60 px-4 pb-4 pt-3.5 space-y-4 animate-fade-in">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Judul Link">
                      <LvInput
                        value={link.label}
                        onChange={(v) => updateLink(link.id, { label: v })}
                        placeholder="Contoh: Instagram Saya"
                      />
                    </Field>

                    <Field label="Pilihan Ikon">
                      <button
                        type="button"
                        onClick={() => setPickingIconForId(link.id)}
                        className="flex w-full items-center justify-between rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground hover:border-[color:var(--leaf)] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-[color:var(--leaf)]" />
                          <span>{link.icon}</span>
                        </span>
                        <span className="text-xs text-muted-foreground">Ubah Ikon ➔</span>
                      </button>
                    </Field>

                    <Field label="Subtitle / Deskripsi Singkat">
                      <LvInput
                        value={link.sub ?? ""}
                        onChange={(v) => updateLink(link.id, { sub: v })}
                        placeholder="@username atau keterangan"
                      />
                    </Field>

                    <Field label="Target URL">
                      <LvInput
                        value={link.href}
                        onChange={(v) => updateLink(link.id, { href: v })}
                        placeholder="https://instagram.com/akun"
                      />
                    </Field>
                  </div>

                  {/* Actions & Toggles Row */}
                  <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-border/40">
                    <div className="flex items-center gap-4">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
                        <input
                          type="checkbox"
                          checked={!!link.highlight}
                          onChange={(e) => updateLink(link.id, { highlight: e.target.checked })}
                          className="h-4 w-4 accent-[color:var(--leaf)] rounded"
                        />
                        <Star className="h-3.5 w-3.5 text-[color:var(--leaf)]" /> Sorot (Featured)
                      </label>

                      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
                        <input
                          type="checkbox"
                          checked={link.active !== false}
                          onChange={(e) => updateLink(link.id, { active: e.target.checked })}
                          className="h-4 w-4 accent-[color:var(--leaf)] rounded"
                        />
                        {link.active !== false ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        Tampilkan
                      </label>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <IconBtn
                        onClick={() => move(link.id, -1)}
                        disabled={i === 0}
                        title="Geser Naik"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        onClick={() => move(link.id, 1)}
                        disabled={i === cfg.links.length - 1}
                        title="Geser Turun"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        onClick={() => duplicateLink(link.id)}
                        title="Duplikat Link"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        onClick={() => {
                          removeLink(link.id);
                          setExpandedId(null);
                        }}
                        title="Hapus Link"
                        variant="danger"
                      >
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
          Belum ada link. Klik "Tambah Link" untuk menambahkan tautan pertama.
        </div>
      )}

      {/* Icon Picker Modal */}
      <IconPickerModal
        isOpen={!!pickingIconForId}
        onClose={() => setPickingIconForId(null)}
        selectedIcon={currentIconTarget?.icon ?? "Link"}
        onSelect={(icon) => {
          if (pickingIconForId) updateLink(pickingIconForId, { icon });
        }}
      />
    </div>
  );
}

// ─── Appearance Tab ───────────────────────────────────────────
const ACCENT_PRESETS = [
  { label: "Sage Hijau", hue: "150" },
  { label: "Ocean Biru", hue: "220" },
  { label: "Lavender Ungu", hue: "280" },
  { label: "Rose Merah", hue: "10" },
  { label: "Sunset Peach", hue: "55" },
  { label: "Emerald Teal", hue: "175" },
  { label: "Amber Emas", hue: "80" },
  { label: "Sky Cyan", hue: "200" },
];

function AppearanceTab({
  cfg,
  update,
}: {
  cfg: ReturnType<typeof useAdminConfig>["cfg"];
  update: (p: Partial<typeof cfg>) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Mode Tema Tampilan" description="Pilih preferensi tema terang, gelap, atau ikuti preferensi perangkat (otomatis).">
        <div className="grid grid-cols-3 gap-3">
          {(["light", "dark", "auto"] as ThemeMode[]).map((m) => (
            <button
              key={m}
              onClick={() => update({ themeMode: m })}
              className={[
                "rounded-2xl border py-4 text-sm font-medium transition-all flex flex-col items-center gap-1.5",
                cfg.themeMode === m
                  ? "border-[color:var(--leaf)] bg-[color:var(--leaf)]/12 text-[color:var(--leaf)] font-semibold ring-2 ring-[color:var(--leaf)]/30"
                  : "border-border bg-card text-muted-foreground hover:border-[color:var(--leaf)]/40",
              ].join(" ")}
            >
              <span className="text-xl">
                {m === "light" ? "☀️" : m === "dark" ? "🌙" : "🔄"}
              </span>
              <span>{m === "light" ? "Terang" : m === "dark" ? "Gelap" : "Otomatis"}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Warna Aksen" description="Warna tema utama untuk ikon, tombol, dan sorotan di bio.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ACCENT_PRESETS.map((p) => {
            const isSelected = cfg.accentColor === p.hue;
            return (
              <button
                key={p.hue}
                onClick={() => update({ accentColor: p.hue })}
                className={[
                  "flex items-center gap-3 rounded-2xl border p-3.5 transition-all text-left",
                  isSelected
                    ? "border-foreground/50 ring-2 ring-foreground/20 bg-secondary/50 font-medium"
                    : "border-border bg-card hover:border-foreground/20",
                ].join(" ")}
              >
                <span
                  className="h-8 w-8 rounded-full shrink-0 shadow-sm flex items-center justify-center text-white text-xs"
                  style={{ background: `oklch(0.62 0.14 ${p.hue})` }}
                >
                  {isSelected && <Check className="h-4 w-4" />}
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">{p.label}</p>
                  <p className="text-[10px] text-muted-foreground">Hue {p.hue}</p>
                </div>
              </button>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}

// ─── Stats Tab ────────────────────────────────────────────────
function StatsTab({
  cfg,
  update,
  refresh,
}: {
  cfg: ReturnType<typeof useAdminConfig>["cfg"];
  update: (p: Partial<typeof cfg>) => void;
  refresh: () => Promise<void>;
}) {
  const totalClicks = cfg.links.reduce((s, l) => s + (l.clicks ?? 0), 0);
  const sorted = [...cfg.links].sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0));
  const maxClicks = Math.max(1, sorted[0]?.clicks ?? 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Total Seluruh Klik" value={totalClicks} icon="🖱️" />
        <StatCard label="Jumlah Link" value={cfg.links.length} icon="🔗" />
        <StatCard
          label="Link Aktif"
          value={cfg.links.filter((l) => l.active !== false && l.href && l.href !== "#").length}
          icon="✅"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <SectionCard title="Tampilkan Statistik Klik Publik" description="Menampilkan jumlah klik di bawah masing-masing tautan pada halaman bio publik.">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-sm font-medium text-foreground">Tampilkan counter klik di halaman bio</span>
          <button
            role="switch"
            aria-checked={cfg.showClickStats}
            onClick={() => update({ showClickStats: !cfg.showClickStats })}
            className={[
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200",
              cfg.showClickStats ? "bg-[color:var(--leaf)]" : "bg-muted",
            ].join(" ")}
          >
            <span
              className={[
                "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
                cfg.showClickStats ? "translate-x-6" : "translate-x-1",
              ].join(" ")}
            />
          </button>
        </label>
      </SectionCard>

      <SectionCard
        title="Statistik Klik per Link"
        description={`Data realtime · ${totalClicks} total klik tercatat`}
      >
        <div className="mb-4 flex justify-end">
          <button
            onClick={refresh}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors text-muted-foreground"
          >
            <RefreshCw className="h-3 w-3" /> Refresh Statistik
          </button>
        </div>

        {totalClicks === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Belum ada klik yang tercatat pada tautan.
          </div>
        ) : (
          <ul className="flex flex-col gap-3.5">
            {sorted.map((link) => {
              const Icon = ICONS[link.icon] ?? ICONS.Link;
              const pct = Math.round(((link.clicks ?? 0) / maxClicks) * 100);
              return (
                <li key={link.id} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[color:var(--leaf)]/12 text-[color:var(--leaf)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="truncate text-xs font-semibold text-foreground">{link.label}</span>
                      <span className="ml-2 shrink-0 text-xs font-bold text-[color:var(--leaf)]">
                        {link.clicks ?? 0} klik ({Math.round(((link.clicks ?? 0) / (totalClicks || 1)) * 100)}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[color:var(--leaf)] to-[color:var(--sunset)] transition-all duration-500"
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

function StatCard({
  label,
  value,
  icon,
  className = "",
}: {
  label: string;
  value: number;
  icon: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-5 shadow-soft ${className}`}>
      <p className="text-2xl">{icon}</p>
      <p className="mt-2 text-3xl font-bold text-foreground tracking-tight">{value}</p>
      <p className="text-xs font-medium text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

// ─── Security Tab ─────────────────────────────────────────────
function SecurityTab({ reset }: { reset: () => void }) {
  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (newPass.length < 6) {
      setMsg({ type: "err", text: "Password baru minimal 6 karakter." });
      return;
    }
    if (newPass !== confirm) {
      setMsg({ type: "err", text: "Konfirmasi password baru tidak cocok." });
      return;
    }
    setLoading(true);
    try {
      const res = await changePasswordFn({
        data: { currentPassword: current, newPassword: newPass, token: getAuthToken() },
      });
      if (res.ok) {
        setCurrent("");
        setNewPass("");
        setConfirm("");
        setMsg({ type: "ok", text: "Password berhasil diganti! Berlaku mulai login berikutnya." });
      } else {
        setMsg({ type: "err", text: res.error ?? "Gagal mengganti password." });
      }
    } catch {
      setMsg({ type: "err", text: "Tidak bisa terhubung ke server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Ganti Password Admin" description="Ubah password admin untuk akses dashboard.">
        <form onSubmit={handleChange} className="flex flex-col gap-3.5 max-w-md">
          <Field label="Password Saat Ini">
            <LvInput type="password" value={current} onChange={setCurrent} placeholder="••••••••" />
          </Field>
          <Field label="Password Baru">
            <LvInput type="password" value={newPass} onChange={setNewPass} placeholder="Minimal 6 karakter" />
          </Field>
          <Field label="Konfirmasi Password Baru">
            <LvInput type="password" value={confirm} onChange={setConfirm} placeholder="Ulangi password baru" />
          </Field>

          {msg && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                msg.type === "ok"
                  ? "bg-[color:var(--leaf)]/15 text-[color:var(--leaf)]"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {msg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={!current || !newPass || !confirm || loading}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-all active:scale-[0.98]"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Simpan Password Baru
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Reset Konfigurasi" description="Kembalikan semua teks, link, dan tampilan ke pengaturan bawaan.">
        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/20 transition-colors"
        >
          <RotateCcw className="h-4 w-4" /> Reset ke Default Bawaan
        </button>
        <p className="mt-2 text-xs text-muted-foreground">
          Perhatian: Tindakan ini akan mengembalikan data link ke default dan tidak dapat dibatalkan.
        </p>
      </SectionCard>
    </div>
  );
}

// ─── Shared UI Helpers ─────────────────────────────────────────
function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
      {children}
    </label>
  );
}

function LvInput({
  value,
  onChange,
  placeholder,
  type = "text",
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
  children,
  onClick,
  disabled,
  title,
  variant = "default",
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
        "rounded-xl border p-2 transition-all disabled:opacity-30",
        variant === "danger"
          ? "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20"
          : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

if (typeof document !== "undefined") {
  const id = "lv-admin-styles";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `
      .lv-input { width:100%; border-radius:.75rem; border:1px solid var(--color-input); background:var(--color-background); padding:.6rem .85rem; font-size:.875rem; color:var(--color-foreground); outline:none; transition:border-color .15s,box-shadow .15s; }
      .lv-input:focus { border-color:var(--leaf); box-shadow:0 0 0 3px color-mix(in oklab,var(--leaf) 20%,transparent); }
      .scrollbar-none::-webkit-scrollbar { display:none; }
      .scrollbar-none { -ms-overflow-style:none; scrollbar-width:none; }
    `;
    document.head.appendChild(s);
  }
}

