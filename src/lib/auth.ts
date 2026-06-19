// Simple client-side auth using a hashed PIN stored in localStorage.
// For production, replace with a real backend auth system.

const AUTH_KEY = "lovin-auth-v1";
// Default password: "admin123" — change via /admin after first login
// Stored as a simple hash (not cryptographic, but obfuscated from plain text)
const DEFAULT_PASS_HASH = btoa("admin123");

function getStoredHash(): string {
  if (typeof window === "undefined") return DEFAULT_PASS_HASH;
  return window.localStorage.getItem("lovin-pass-hash") ?? DEFAULT_PASS_HASH;
}

export function hashPassword(password: string): string {
  return btoa(password);
}

export function checkPassword(password: string): boolean {
  return hashPassword(password) === getStoredHash();
}

export function changePassword(newPassword: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("lovin-pass-hash", hashPassword(newPassword));
}

export function login(): void {
  if (typeof window === "undefined") return;
  // Session expires after 8 hours
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  window.sessionStorage.setItem(AUTH_KEY, String(expires));
}

export function logout(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(AUTH_KEY);
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  const raw = window.sessionStorage.getItem(AUTH_KEY);
  if (!raw) return false;
  const expires = Number(raw);
  if (Date.now() > expires) {
    window.sessionStorage.removeItem(AUTH_KEY);
    return false;
  }
  return true;
}
