import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'

/**
 * Error body returned by the backend: `{status, message}`.
 */
interface ApiErrorBody {
  readonly status: number
  readonly message: string
}

/**
 * Checks whether a value has the shape of the backend error body.
 *
 * @param value value to check.
 * @returns `true` when it carries a string `message`.
 */
const isApiErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === 'object' && value !== null && typeof (value as { message?: unknown }).message === 'string'

/**
 * Turns an RTK Query error into a message for the user. It prefers the message resolved by the backend, then a
 * network message, and finally the screen's own fallback.
 *
 * @param error error returned by an RTK Query hook.
 * @param fallback message shown when the API does not provide one.
 * @returns the message to display.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function errorMessage(error: FetchBaseQueryError | SerializedError | undefined, fallback: string): string {
  if (error && 'status' in error) {
    if (isApiErrorBody(error.data)) return error.data.message
    if (error.status === 'FETCH_ERROR') return 'We could not reach the server. Check your connection and try again.'
  }
  return fallback
}
