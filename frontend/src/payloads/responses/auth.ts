/** Role of a user, as defined by the backend. */
export type Role = 'CUSTOMER' | 'ADMIN'

/**
 * Public profile of a user, returned by `GET /api/auth/me` and inside every session.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface UserResponse {
  /** User identifier. */
  readonly id: number
  /** Login email. */
  readonly email: string
  /** Name shown in the store. */
  readonly fullName: string
  /** Role of the user. */
  readonly role: Role
}

/**
 * Session opened by `POST /api/auth/login` or `POST /api/auth/register`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface AuthResponse {
  /** Bearer access token. */
  readonly token: string
  /** Expiry of the token, ISO-8601 in UTC. */
  readonly expiresAt: string
  /** Signed-in user. */
  readonly user: UserResponse
}
