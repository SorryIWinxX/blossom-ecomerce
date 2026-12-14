/** Lifecycle status of an order. */
export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'CANCELLED'

/**
 * Line of a placed order, with the price charged.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface OrderItemResponse {
  /** Ordered product. */
  readonly productId: number
  /** Product name. */
  readonly productName: string
  /** Ordered units. */
  readonly quantity: number
  /** Price charged per unit. */
  readonly unitPrice: number
  /** Unit price multiplied by quantity. */
  readonly subtotal: number
}

/**
 * Placed order, returned by `POST /api/orders`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface OrderResponse {
  /** Order number. */
  readonly id: number
  /** Lifecycle status. */
  readonly status: OrderStatus
  /** Amount charged. */
  readonly total: number
  /** Moment it was placed, ISO-8601 in UTC. */
  readonly createdAt: string
  /** Lines of the order. */
  readonly items: readonly OrderItemResponse[]
}
