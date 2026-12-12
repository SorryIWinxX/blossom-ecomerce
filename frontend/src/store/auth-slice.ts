import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthResponse } from '@/payloads/responses/auth'

/**
 * Authentication state of the application.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface AuthState {
  /** Current session, or `null` when signed out. */
  readonly session: AuthResponse | null
  /** `true` when the API rejected the token, so the login screen can explain why the user was signed out. */
  readonly expired: boolean
}

/** Signed-out state. */
export const defaultAuthState: AuthState = { session: null, expired: false }

/**
 * Session of the signed-in user. Persistence is handled by the store (see `createStore`), so reducers stay pure.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const authSlice = createSlice({
  name: 'auth',
  initialState: defaultAuthState,
  reducers: {
    /** Opens a session after a login or a registration. */
    signedIn: (_state, action: PayloadAction<AuthResponse>) => ({ session: action.payload, expired: false }),
    /** Closes the session on demand. */
    signedOut: () => defaultAuthState,
    /** Closes the session because the API no longer accepts the token. */
    sessionExpired: () => ({ session: null, expired: true }),
  },
  selectors: {
    selectSession: (state) => state.session,
    selectCurrentUser: (state) => state.session?.user ?? null,
    selectToken: (state) => state.session?.token ?? null,
    selectSessionExpired: (state) => state.expired,
  },
})

export const { signedIn, signedOut, sessionExpired } = authSlice.actions
export const { selectSession, selectCurrentUser, selectToken, selectSessionExpired } = authSlice.selectors
export const authReducer = authSlice.reducer
