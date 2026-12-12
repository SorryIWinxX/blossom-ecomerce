/**
 * Health status returned by `GET /api/health`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default interface HealthResponse {
  /** Overall status. */
  readonly status: 'UP' | 'DOWN'
  /** Application name. */
  readonly application: string
  /** Application version. */
  readonly version: string
  /** Database status. */
  readonly database: 'UP' | 'DOWN'
}
