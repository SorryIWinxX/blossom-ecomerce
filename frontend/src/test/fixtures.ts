import type { RootState } from '@/app/store'
import type { AuthResponse } from '@/payloads/responses/auth'
import type { PageResponse } from '@/payloads/responses/page'
import type { CartItem } from '@/store/cart-slice'
import type { OrderResponse } from '@/payloads/responses/order'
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

/**
 * Builds a placed order with a bouquet and a vase.
 *
 * @param id order number.
 * @param overrides other fields.
 * @returns the order.
 */
export const placedOrder = (id: number, overrides: Partial<OrderResponse> = {}): OrderResponse => ({
  id,
  status: 'PENDING',
  total: 145.8,
  createdAt: '2026-12-13T12:00:00Z',
  items: [
    {
      productId: 1,
      productName: 'Classic Red Roses',
      imageUrl: null,
      category: categories[0],
      quantity: 2,
      unitPrice: 59.9,
      subtotal: 119.8,
    },
    {
      productId: 2,
      productName: 'Ceramic Bud Vase',
      imageUrl: null,
      category: categories[0],
      quantity: 1,
      unitPrice: 26,
      subtotal: 26,
    },
  ],
  ...overrides,
})

/**
 * Wraps orders in a page of the order history.
 *
 * @param content orders of the page.
 * @param totalElements orders across all pages.
 * @param pageNumber zero-based page.
 * @returns the page.
 */
export const ordersPage = (
  content: OrderResponse[],
  totalElements = content.length,
  pageNumber = 0,
): PageResponse<OrderResponse> => ({
  content,
  page: pageNumber,
  size: 10,
  totalElements,
  totalPages: Math.ceil(totalElements / 10),
})
