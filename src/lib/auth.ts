/**
 * Client-side auth helpers.
 * Password verification and token issuance is done server-side via loginFn.
 * This file only manages the session token in sessionStorage.
 */

import { getAuthToken, setAuthToken, clearAuthToken } from "./lovin-config";

export { getAuthToken, setAuthToken, clearAuthToken };

// ─── Session helpers ──────────────────────────────────────────

/** Returns true if a token exists in the current session. */
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!getAuthToken();
}

/** Stores the server-issued token in sessionStorage (8h TTL enforced server-side). */
export function storeSession(token: string) {
  setAuthToken(token);
}

/** Clears the session token. */
export function logout() {
  clearAuthToken();
}
