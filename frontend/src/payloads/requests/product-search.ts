/** Sort values accepted by the backend. */
export type ProductSort = 'name,asc' | 'name,desc' | 'price,asc' | 'price,desc' | 'createdAt,desc'

/**
 * Query of `GET /api/products`. Every filter is optional.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface ProductSearchRequest {
  /** Text the name contains. */
  readonly name?: string
  /** Category identifier. */
  readonly categoryId?: number
  /** Inclusive minimum price. */
  readonly minPrice?: number
  /** Inclusive maximum price. */
  readonly maxPrice?: number
  /** Zero-based page. */
  readonly page: number
  /** Page size. */
  readonly size: number
  /** Sort order. */
  readonly sort: ProductSort
}
