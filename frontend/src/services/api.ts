import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/app/store'
import { sessionExpired } from '@/store/auth-slice'

/** Plain fetch with the Bearer token of the current session, if any. */
const rawBaseQuery = fetchBaseQuery({
  // Absolute URL on the current origin: works in the browser and in Node-based tests alike.
  baseUrl: `${window.location.origin}/api`,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.session?.token
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

/**
 * Base query that signs the user out when the API rejects their token (expired or revoked), so every screen falls
 * back to the login flow instead of showing a stale session.
 */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, apiContext, extra) => {
  const result = await rawBaseQuery(args, apiContext, extra)
  const signedIn = Boolean((apiContext.getState() as RootState).auth.session)
  if (result.error?.status === 401 && signedIn) {
    apiContext.dispatch(sessionExpired())
    apiContext.dispatch(api.util.resetApiState())
  }
  return result
}

/**
 * Single RTK Query API slice of the application. It calls the backend under `/api`, which the Vite dev server and
 * nginx proxy to Spring Boot, so the browser always talks to its own origin.
 * Feature services add their endpoints with `api.injectEndpoints`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['CurrentUser', 'Product', 'Category', 'Order'],
  endpoints: () => ({}),
})
