import { useOutletContext } from 'react-router'

/**
 * Services the store admin layout offers to its sections through the router outlet.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface AdminOutletContext {
  /** Confirms a saved change in a snackbar. */
  readonly notify: (message: string) => void
}

/**
 * Returns the notifier of the store admin layout.
 *
 * @returns a function that shows a confirmation to the user.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function useAdminNotify(): AdminOutletContext['notify'] {
  return useOutletContext<AdminOutletContext>().notify
}
