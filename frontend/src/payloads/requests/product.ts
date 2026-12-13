/**
 * Body of `POST /api/products` and `PUT /api/products/{product-id}` (administrators only).
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface ProductRequest {
  /** Display name. */
  readonly name: string
  /** Long description, or `null` for none. */
  readonly description: string | null
  /** Unit price, greater than 0 with at most 2 decimals. */
  readonly price: number
  /** Units available, 0 or more. */
  readonly stock: number
  /** Picture URL, or `null` to show the category illustration. */
  readonly imageUrl: string | null
  /** Category identifier. */
  readonly categoryId: number
}

/**
 * Body of `POST /api/categories` and `PUT /api/categories/{category-id}` (administrators only).
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface CategoryRequest {
  /** Category name, unique regardless of case. */
  readonly name: string
}
