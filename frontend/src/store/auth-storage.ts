import type { AuthResponse } from '@/payloads/responses/auth'

/** Key of the session in `sessionStorage`. */
export const AUTH_STORAGE_KEY = 'blossom-auth'

/**
 * Checks whether a session is still valid.
 *
 * @param session stored session.
 * @param now current time in milliseconds.
 * @returns `true` while the token has not expired.
 */
export const isSessionActive = (session: AuthResponse, now = Date.now()): boolean =>
  Date.parse(session.expiresAt) > now

/**
 * Reads the session kept in `sessionStorage`, so a page reload does not sign the user out. The tab-scoped storage
 * (instead of `localStorage`) ends the session when the tab closes.
 *
 * @returns the stored session, or `null` if there is none, it is corrupt or it has expired.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function loadSession(): AuthResponse | null {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AuthResponse
    return typeof session.token === 'string' && isSessionActive(session) ? session : null
  } catch {
    // Corrupt JSON: behave as signed out.
    return null
  }
}

/**
 * Stores or clears the session in `sessionStorage`.
 *
 * @param session session to keep, or `null` to remove it.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function saveSession(session: AuthResponse | null): void {
  if (session) sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  else sessionStorage.removeItem(AUTH_STORAGE_KEY)
}
