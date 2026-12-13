/**
 * One page of results returned by the backend.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface PageResponse<T> {
  /** Items of the page. */
  readonly content: readonly T[]
  /** Zero-based page number. */
  readonly page: number
  /** Requested page size. */
  readonly size: number
  /** Items across all pages. */
  readonly totalElements: number
  /** Number of pages. */
  readonly totalPages: number
}
