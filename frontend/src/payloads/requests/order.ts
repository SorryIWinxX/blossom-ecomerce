/**
 * Line of `POST /api/orders`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface OrderItemRequest {
  /** Product to buy. */
  readonly productId: number
  /** Units to buy, 1 to 99. */
  readonly quantity: number
}

/**
 * Body of `POST /api/orders`. Prices are not sent: the backend charges the current catalog price.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface OrderRequest {
  /** One line per product. */
  readonly items: readonly OrderItemRequest[]
}

/**
 * Page of `GET /api/orders/me` to read.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface OrderHistoryRequest {
  /** Zero-based page. */
  readonly page: number
  /** Orders per page, 1 to 20. */
  readonly size: number
}
