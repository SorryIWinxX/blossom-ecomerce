import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { api } from '@/services/api'
import { authSlice, defaultAuthState } from '@/store/auth-slice'
import { loadSession, saveSession } from '@/store/auth-storage'
import { cartSlice } from '@/store/cart-slice'
import { loadCart, saveCart } from '@/store/cart-storage'

/** Root reducer: the API cache plus the application slices. */
const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  [authSlice.reducerPath]: authSlice.reducer,
  [cartSlice.reducerPath]: cartSlice.reducer,
})

export type RootState = ReturnType<typeof rootReducer>

/**
 * Creates the Redux store. A factory (instead of a singleton only) lets tests start from a clean or preloaded
 * store. Without a preloaded state, the session is restored from `sessionStorage` and the cart from `localStorage`,
 * and every later change of either is written back.
 *
 * @param preloadedState initial state, used by tests.
 * @returns a new store with the API slice and its middleware.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export const createStore = (preloadedState?: Partial<RootState>) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState ?? { auth: { ...defaultAuthState, session: loadSession() }, cart: loadCart() },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
  })

  let { session } = store.getState().auth
  let { cart } = store.getState()
  store.subscribe(() => {
    const state = store.getState()
    if (state.auth.session !== session) {
      session = state.auth.session
      saveSession(session)
    }
    if (state.cart !== cart) {
      cart = state.cart
      saveCart(cart)
    }
  })

  // Refetch on window focus / reconnect.
  setupListeners(store.dispatch)
  return store
}

/** Store used by the running application. */
export const store = createStore()

export type AppStore = ReturnType<typeof createStore>
export type AppDispatch = AppStore['dispatch']
