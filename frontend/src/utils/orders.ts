import type { OrderResponse } from '@/payloads/responses/order'

/**
 * Counts the units of an order.
 *
 * @param order order to count.
 * @returns the sum of every line's quantity.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function countUnits(order: Pick<OrderResponse, 'items'>): number {
  return order.items.reduce((count, item) => count + item.quantity, 0)
}

/**
 * Writes a count with its noun in singular or plural.
 *
 * @param count how many.
 * @param noun singular noun, made plural with an `s`.
 * @returns for example `1 item` or `3 items`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function countOf(count: number, noun: string): string {
  return `${String(count)} ${count === 1 ? noun : `${noun}s`}`
}
