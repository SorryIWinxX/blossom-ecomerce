import { defaultCartState, MAX_QUANTITY, type CartItem, type CartState } from '@/store/cart-slice'

/** `localStorage` key of the cart. */
export const CART_STORAGE_KEY = 'blossom-cart'

/**
 * Checks that a stored entry still looks like a cart item, so an old or tampered value cannot break the screens.
 *
 * @param value stored entry.
 * @returns `true` if it can be used.
 */
const isCartItem = (value: unknown): value is CartItem => {
  const item = value as Partial<CartItem> | null
  return (
    typeof item === 'object' &&
    item !== null &&
    Number.isInteger(item.productId) &&
    typeof item.name === 'string' &&
    typeof item.price === 'number' &&
    Number.isInteger(item.stock) &&
    Number.isInteger(item.quantity) &&
    (item.quantity ?? 0) >= 1 &&
    (item.quantity ?? 0) <= MAX_QUANTITY &&
    typeof item.category?.name === 'string'
  )
}

/**
 * Reads the cart saved in this browser.
 *
 * @returns the saved cart, or an empty one if there is none or it is unreadable.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return defaultCartState
    const items: unknown = (JSON.parse(raw) as { items?: unknown }).items
    return Array.isArray(items) ? { items: items.filter(isCartItem) } : defaultCartState
  } catch {
    // Corrupt JSON: start with an empty cart.
    return defaultCartState
  }
}

/**
 * Saves the cart in this browser, or forgets it when empty.
 *
 * @param cart cart to save.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export function saveCart(cart: CartState): void {
  if (cart.items.length > 0) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  else localStorage.removeItem(CART_STORAGE_KEY)
}
