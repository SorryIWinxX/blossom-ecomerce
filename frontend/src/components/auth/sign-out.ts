import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAppDispatch } from '@/app/hooks'
import { api } from '@/services/api'
import { signedOut } from '@/store/auth-slice'

/** Navigation state asking the shop layout to close the session once home is shown. */
interface SignOutState {
  readonly signOut: true
}

/**
 * Tells whether a navigation state carries a sign-out request.
 *
 * @param state navigation state.
 * @returns `true` if the session must be closed.
 */
const isSignOutState = (state: unknown): state is SignOutState =>
  typeof state === 'object' && state !== null && (state as Partial<SignOutState>).signOut === true

/**
 * Returns a function that signs the user out and goes home.
 *
 * <p>
 * Closing the session while a private page is still on screen would make its guard send the user to the login
 * screen. So, away from home, it first goes home carrying a sign-out request, and the shop layout closes the session
 * once home is shown (see {@link useCompleteSignOut}). This works from any layout, including the store admin.
 * </p>
 *
 * @returns the sign-out action.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function useSignOut(): () => void {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return useCallback(() => {
    if (pathname === '/') {
      dispatch(signedOut())
      dispatch(api.util.resetApiState())
      return
    }
    const state: SignOutState = { signOut: true }
    void navigate('/', { replace: true, state })
  }, [dispatch, navigate, pathname])
}

/**
 * Completes a sign-out requested by {@link useSignOut}: closes the session and drops the cached data of the previous
 * user. Effects run after the new page is committed, so the private page and its guard are gone by then.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function useCompleteSignOut(): void {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pathname, state } = useLocation()

  useEffect(() => {
    if (!isSignOutState(state)) return
    dispatch(signedOut())
    dispatch(api.util.resetApiState())
    // Forget the request, so going back and forth does not sign out again.
    void navigate(pathname, { replace: true, state: null })
  }, [state, pathname, dispatch, navigate])
}
