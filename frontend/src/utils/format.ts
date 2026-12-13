/** Currency formatter of the store. */
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/**
 * Formats a price for display.
 *
 * @param value amount in dollars.
 * @returns the formatted price, for example `$45.00`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function formatPrice(value: number): string {
  return currency.format(value)
}
