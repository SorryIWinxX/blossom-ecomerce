import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CategoryResponse, ProductResponse } from '@/payloads/responses/product'

/** Most units of one product a cart (and an order) can hold; the backend enforces the same limit. */
export const MAX_QUANTITY = 99

/**
 * Product in the cart, with the catalog data needed to show it without asking the API again.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export interface CartItem {
  /** Product identifier. */
  readonly productId: number
  /** Product name. */
  readonly name: string
  /** Unit price when it was added; the order charges the current price. */
  readonly price: number
  /** Picture URL, if any. */
  readonly imageUrl: string | null
  /** Category, used for the illustration and the label. */
  readonly category: CategoryResponse
  /** Units available when it was added; the quantity never goes above it. */
  readonly stock: number
  /** Units in the cart. */
  readonly quantity: number
}

/**
 * Shopping cart. It lives in the browser (saved in `localStorage`), so it survives reloads and does not need an
 * account until the order is placed.
 */
export interface CartState {
  /** Products in the order they were added. */
  readonly items: readonly CartItem[]
}

/** Empty cart. */
export const defaultCartState: CartState = { items: [] }

/**
 * Keeps a quantity between 1 and what can be bought.
 *
 * @param quantity requested units.
 * @param stock units available.
 * @returns the allowed units.
 */
export const clampQuantity = (quantity: number, stock: number): number =>
  Math.max(1, Math.min(Math.floor(quantity), stock, MAX_QUANTITY))

/**
 * Cart slice: add, change, remove and clear, with quantities always within the available stock.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export const cartSlice = createSlice({
  name: 'cart',
  initialState: defaultCartState,
  reducers: {
    /** Adds units of a product, joining them with the units already in the cart. */
    itemAdded: (state, action: PayloadAction<{ product: ProductResponse; quantity: number }>) => {
      const { product, quantity } = action.payload
      if (product.stock === 0) return
      const existing = state.items.find((item) => item.productId === product.id)
      if (existing) {
        existing.stock = product.stock
        existing.price = product.price
        existing.quantity = clampQuantity(existing.quantity + quantity, product.stock)
        return
      }
      state.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
        stock: product.stock,
        quantity: clampQuantity(quantity, product.stock),
      })
    },
    /** Sets the units of a product already in the cart. */
    quantityChanged: (state, action: PayloadAction<{ productId: number; quantity: number }>) => {
      const item = state.items.find((candidate) => candidate.productId === action.payload.productId)
      if (item) item.quantity = clampQuantity(action.payload.quantity, item.stock)
    },
    /** Takes a product out of the cart. */
    itemRemoved: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload)
    },
    /** Empties the cart, after placing the order. */
    cartCleared: () => defaultCartState,
  },
  selectors: {
    selectCartItems: (state) => state.items,
    selectCartCount: (state) => state.items.reduce((count, item) => count + item.quantity, 0),
    // Cents avoid floating point drift (0.1 + 0.2).
    selectCartTotal: (state) =>
      state.items.reduce((cents, item) => cents + Math.round(item.price * 100) * item.quantity, 0) / 100,
    selectCartQuantityOf: (state, productId: number) =>
      state.items.find((item) => item.productId === productId)?.quantity ?? 0,
  },
})

export const { itemAdded, quantityChanged, itemRemoved, cartCleared } = cartSlice.actions
export const { selectCartItems, selectCartCount, selectCartTotal, selectCartQuantityOf } = cartSlice.selectors
