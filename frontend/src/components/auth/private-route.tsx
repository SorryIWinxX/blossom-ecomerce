import type { ReactElement } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAppSelector } from '@/app/hooks'
import type { AuthRedirectState } from '@/components/auth/redirect-target'
import { selectSession } from '@/store/auth-slice'

/**
 * Guards the routes nested under it: anonymous users go to the login screen, which brings them back here after
 * signing in.
 *
 * @returns the nested route, or a redirect to `/login`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function PrivateRoute(): ReactElement {
  const session = useAppSelector(selectSession)
  const location = useLocation()

  if (!session) {
    const state: AuthRedirectState = { from: location }
    return <Navigate to="/login" replace state={state} />
  }
  return <Outlet />
}
