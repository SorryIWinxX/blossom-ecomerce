/**
 * Body of `POST /api/auth/login`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface LoginRequest {
  /** Login email, case insensitive. */
  readonly email: string
  /** Plain password. */
  readonly password: string
}

/**
 * Body of `POST /api/auth/register`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface RegisterRequest {
  /** Name shown in the store. */
  readonly fullName: string
  /** Login email. */
  readonly email: string
  /** Plain password, 8 to 72 characters. */
  readonly password: string
}
