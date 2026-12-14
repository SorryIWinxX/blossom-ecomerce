import { http, HttpResponse } from 'msw'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { RootState } from '@/app/store'
import CartPage from '@/components/cart/cart-page'
import type { CartItem } from '@/store/cart-slice'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { adminState, API_URL, cartItem, categories, signedInState } from '@/test/fixtures'

/** Store state with a cart, for a visitor or a signed-in user. */
const withCart = (items: CartItem[], base: Partial<RootState> = {}): Partial<RootState> => ({ ...base, cart: { items } })

const roses = cartItem(1, 'Classic Red Roses', { price: 59.9, quantity: 2, stock: 3 })
const vase = cartItem(2, 'Ceramic Bud Vase', { price: 26, quantity: 1 })

describe('CartPage', () => {
  it('invites to shop when the cart is empty', () => {
    renderWithProviders(<CartPage />, { path: '/cart' })

    expect(screen.getByTestId('cart-empty')).toHaveTextContent('Your cart is empty')
    expect(screen.getByRole('link', { name: 'Browse the shop' })).toHaveAttribute('href', '/products')
  })

  it('shows every line with its subtotal and the total', () => {
    renderWithProviders(<CartPage />, { path: '/cart', preloadedState: withCart([roses, vase]) })

    const lines = screen.getAllByTestId('cart-line')
    expect(lines).toHaveLength(2)
    expect(within(lines[0]).getByTestId('cart-line-subtotal')).toHaveTextContent('$119.80')
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$145.80')
    expect(screen.getByText('3 items')).toBeInTheDocument()
  })

  it('changes quantities within the stock and removes lines', async () => {
    const { store } = renderWithProviders(<CartPage />, { path: '/cart', preloadedState: withCart([roses, vase]) })

    await userEvent.click(screen.getByRole('button', { name: 'Increase Classic Red Roses' }))
    expect(screen.getByLabelText('Quantity of Classic Red Roses')).toHaveTextContent('3')
    expect(screen.getByRole('button', { name: 'Increase Classic Red Roses' })).toBeDisabled()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$205.70')

    await userEvent.click(screen.getByRole('button', { name: 'Remove Ceramic Bud Vase' }))
    expect(screen.getAllByTestId('cart-line')).toHaveLength(1)
    expect(store.getState().cart.items.map((item) => item.productId)).toEqual([1])
  })

  it('sends visitors to sign in and back to the cart', async () => {
    const { router } = renderWithProviders(<CartPage />, { path: '/cart', preloadedState: withCart([roses]) })

    await userEvent.click(screen.getByRole('button', { name: 'Sign in to place your order' }))

    expect(router.state.location.pathname).toBe('/login')
    expect((router.state.location.state as { from: { pathname: string } }).from.pathname).toBe('/cart')
  })

  it('places the order, empties the cart and confirms it', async () => {
    let body: unknown
    server.use(
      http.post(`${API_URL}/orders`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(
          {
            id: 42,
            status: 'PENDING',
            total: 145.8,
            createdAt: '2026-12-13T10:00:00Z',
            items: [
              { productId: 1, productName: 'Classic Red Roses', imageUrl: null, category: categories[0], quantity: 2, unitPrice: 59.9, subtotal: 119.8 },
              { productId: 2, productName: 'Ceramic Bud Vase', imageUrl: null, category: categories[0], quantity: 1, unitPrice: 26, subtotal: 26 },
            ],
          },
          { status: 201 },
        )
      }),
    )
    const { store } = renderWithProviders(<CartPage />, {
      path: '/cart',
      preloadedState: withCart([roses, vase], signedInState),
    })

    await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

    expect(await screen.findByTestId('order-placed')).toHaveTextContent('Order #42 · 3 items · $145.80')
    expect(screen.getByRole('link', { name: 'View order' })).toHaveAttribute('href', '/orders/42')
    expect(body).toEqual({ items: [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }] })
    expect(store.getState().cart.items).toEqual([])
  })

  it('keeps the cart and explains stock problems', async () => {
    server.use(
      http.post(`${API_URL}/orders`, () =>
        HttpResponse.json({ status: 409, message: 'Ceramic Bud Vase is out of stock.' }, { status: 409 }),
      ),
    )
    const { store } = renderWithProviders(<CartPage />, {
      path: '/cart',
      preloadedState: withCart([roses, vase], signedInState),
    })

    await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

    expect(await screen.findByText('Ceramic Bud Vase is out of stock.')).toBeInTheDocument()
    expect(store.getState().cart.items).toHaveLength(2)

    // Fixing the cart clears the old error.
    await userEvent.click(screen.getByRole('button', { name: 'Remove Ceramic Bud Vase' }))
    await waitFor(() => expect(screen.queryByText('Ceramic Bud Vase is out of stock.')).not.toBeInTheDocument())
  })

  it('tells administrators they cannot place orders', () => {
    renderWithProviders(<CartPage />, { path: '/cart', preloadedState: withCart([roses], adminState) })

    expect(screen.getByText('Administrators cannot place orders. Sign in as a customer to buy.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Place order' })).toBeDisabled()
  })
})
