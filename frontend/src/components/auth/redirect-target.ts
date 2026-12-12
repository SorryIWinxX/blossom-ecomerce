import type { Location } from 'react-router'

/** Router state left by {@link PrivateRoute} when it sends an anonymous user to the login screen. */
export interface AuthRedirectState {
  /** Location the user tried to open. */
  readonly from?: Location
}

/**
 * Returns where to go once the user is signed in: back to the private page that sent them to the login screen,
 * or home.
 *
 * @param location current location, possibly carrying {@link AuthRedirectState}.
 * @returns the path (with its query string) to navigate to.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function redirectTarget(location: Location): string {
  const from = (location.state as AuthRedirectState | null)?.from
  return from ? `${from.pathname}${from.search}` : '/'
}
