import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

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
  // Absolute URL on the current origin: works in the browser and in Node-based tests alike.
  baseQuery: fetchBaseQuery({ baseUrl: `${window.location.origin}/api` }),
  endpoints: () => ({}),
})
