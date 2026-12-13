/**
 * Category of the catalog, returned by `GET /api/categories` and inside every product.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface CategoryResponse {
  /** Category identifier. */
  readonly id: number
  /** Category name. */
  readonly name: string
}

/**
 * Product of the catalog, returned by `GET /api/products` and `GET /api/products/{product-id}`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface ProductResponse {
  /** Product identifier. */
  readonly id: number
  /** Display name. */
  readonly name: string
  /** Long description, if any. */
  readonly description: string | null
  /** Unit price. */
  readonly price: number
  /** Units available. */
  readonly stock: number
  /** Picture URL, if any; an illustration is drawn otherwise. */
  readonly imageUrl: string | null
  /** Category of the product. */
  readonly category: CategoryResponse
}
