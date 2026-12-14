import type { RootState } from '@/app/store'
import type { AuthResponse } from '@/payloads/responses/auth'
import type { PageResponse } from '@/payloads/responses/page'
import type { CartItem } from '@/store/cart-slice'
import type { ProductResponse } from '@/payloads/responses/product'

/** Base URL of the API in tests (jsdom runs on http://localhost:3000). */
export const API_URL = 'http://localhost:3000/api'

/** Session of the demo customer, valid for one hour. */
export const customerSession: AuthResponse = {
  token: 'customer-token',
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
  user: { id: 2, email: 'customer@blossom.net', fullName: 'Carla Customer', role: 'CUSTOMER' },
}

/** Store state of a signed-in customer. */
export const signedInState: Partial<RootState> = { auth: { session: customerSession, expired: false } }

/** Session of the demo administrator, valid for one hour. */
export const adminSession: AuthResponse = {
  token: 'admin-token',
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
  user: { id: 1, email: 'admin@blossom.net', fullName: 'Ada Admin', role: 'ADMIN' },
}

/** Store state of a signed-in administrator. */
export const adminState: Partial<RootState> = { auth: { session: adminSession, expired: false } }

/** Categories of the seed data. */
export const categories = [
  { id: 1, name: 'Bouquets' },
  { id: 3, name: 'Succulents' },
]

/**
 * Builds a catalog product.
 *
 * @param id product identifier.
 * @param name product name.
 * @param overrides other fields.
 * @returns the product.
 */
export const product = (id: number, name: string, overrides: Partial<ProductResponse> = {}): ProductResponse => ({
  id,
  name,
  description: `${name} description`,
  price: 20 + id,
  stock: 30,
  imageUrl: null,
  category: categories[0],
  ...overrides,
})

/**
 * Wraps products in a page response.
 *
 * @param content products of the page.
 * @param totalElements products across all pages.
 * @returns the page.
 */
export const page = (content: ProductResponse[], totalElements = content.length): PageResponse<ProductResponse> => ({
  content,
  page: 0,
  size: 12,
  totalElements,
  totalPages: Math.ceil(totalElements / 12),
})

/**
 * Builds a cart line.
 *
 * @param productId product identifier.
 * @param name product name.
 * @param overrides other fields.
 * @returns the cart item.
 */
export const cartItem = (productId: number, name: string, overrides: Partial<CartItem> = {}): CartItem => ({
  productId,
  name,
  price: 10,
  imageUrl: null,
  category: categories[0],
  stock: 20,
  quantity: 1,
  ...overrides,
})
