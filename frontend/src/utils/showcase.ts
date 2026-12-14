import type { ProductResponse } from '@/payloads/responses/product'

/** Products shown in the hero. */
export const SHOWCASE_SIZE = 3

/**
 * Chooses the products of the hero: the newest ones in stock, one per category first so the pictures differ, then
 * the next newest if there are fewer categories than places.
 *
 * @param newest products from the newest.
 * @returns at most {@link SHOWCASE_SIZE} products.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export const pickShowcase = (newest: readonly ProductResponse[]): ProductResponse[] => {
  const inStock = newest.filter((product) => product.stock > 0)
  const seen = new Set<number>()
  const varied = inStock.filter((product) => {
    if (seen.has(product.category.id)) return false
    seen.add(product.category.id)
    return true
  })
  const rest = inStock.filter((product) => !varied.includes(product))
  return [...varied, ...rest].slice(0, SHOWCASE_SIZE)
}
