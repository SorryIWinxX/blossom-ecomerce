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

/** Date and time formatter of the store, in the visitor's time zone. */
const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

/**
 * Formats a moment for display.
 *
 * @param iso ISO-8601 instant, as the API sends it.
 * @returns the formatted date and time, for example `Dec 13, 2026, 10:00 AM`.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso))
}
