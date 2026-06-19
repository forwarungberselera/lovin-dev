import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { checkPassword, login, isAuthenticated } from "@/lib/auth";
import { Eye, EyeOff, Lock, Leaf, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Login · Admin Lovin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  // Redirect if already authed
  useEffect(() => {
    if (isAuthenticated()) {
      navigate({ to: "/admin" });
    }
  }, [navigate]);

  // Lockout countdown
  useEffect(() => {
    if (!locked) return;
    if (lockTimer <= 0) {
      setLocked(false);
      setAttempts(0);
      return;
    }
    const t = setTimeout(() => setLockTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [locked, lockTimer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;

    setLoading(true);
    setError("");

    // Simulate slight delay to prevent brute force timing
    await new Promise((r) => setTimeout(r, 400));

    if (checkPassword(password)) {
      login();
      navigate({ to: "/admin" });
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setPassword("");
      if (newAttempts >= 5) {
        setLocked(true);
        setLockTimer(30);
        setError("Terlalu banyak percobaan. Tunggu 30 detik.");
      } else {
        setError(`Password salah. ${5 - newAttempts} percobaan tersisa.`);
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4"
      style={{ background: "var(--gradient-sky)" }}>
      {/* Decorative leaves */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <Leaf className="absolute top-12 left-8 h-7 w-7 text-[color:var(--leaf)] opacity-25 animate-sway" />
        <Leaf className="absolute bottom-20 right-10 h-9 w-9 text-[color:var(--leaf)] opacity-20 animate-float-slow" />
        <Leaf className="absolute top-1/2 right-6 h-5 w-5 text-[color:var(--leaf)] opacity-15 animate-drift" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Card */}
        <div className="rounded-3xl border border-border/60 bg-card/90 p-8 shadow-leaf backdrop-blur-sm">

          {/* Logo area */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[color:var(--leaf)]/15 text-[color:var(--leaf)] shadow-soft">
              <Lock className="h-6 w-6" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-medium text-foreground">Admin Lovin</h1>
              <p className="mt-1 text-sm text-muted-foreground">Masukkan password untuk lanjut</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="relative">
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={locked || loading}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={[
                    "w-full rounded-xl border px-4 py-3 pr-12 text-sm outline-none transition-all duration-200",
                    "bg-background text-foreground placeholder:text-muted-foreground/50",
                    "focus:ring-2 focus:ring-[color:var(--leaf)]/30 focus:border-[color:var(--leaf)]",
                    error ? "border-destructive" : "border-input",
                    locked ? "opacity-50 cursor-not-allowed" : "",
                  ].join(" ")}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                  aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
                {locked && (
                  <span className="ml-auto font-mono font-semibold">{lockTimer}s</span>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || locked || !password}
              className={[
                "mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200",
                "bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98]",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              ].join(" ")}
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                  Memeriksa...
                </>
              ) : locked ? (
                `Dikunci (${lockTimer}s)`
              ) : (
                "Masuk →"
              )}
            </button>
          </form>

          {/* Hint */}
          <p className="mt-6 text-center text-xs text-muted-foreground/60">
            Password default: <code className="rounded bg-secondary px-1 py-0.5 font-mono">admin123</code>
          </p>
        </div>

        {/* Back link */}
        <div className="mt-4 text-center">
          <a href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            ← Kembali ke halaman utama
          </a>
        </div>
      </div>
    </div>
  );
}
