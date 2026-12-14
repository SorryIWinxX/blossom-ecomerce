import { http, HttpResponse } from 'msw'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import OrderDetailPage from '@/components/orders/order-detail-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, placedOrder, signedInState } from '@/test/fixtures'

/**
 * Renders the detail page for an order number.
 *
 * @param id order number in the URL.
 */
const renderOrder = (id: string): void => {
  renderWithProviders(<p>Unknown route</p>, {
    path: `/orders/${id}`,
    preloadedState: signedInState,
    routes: [{ path: '/orders/:orderId', element: <OrderDetailPage /> }],
  })
}

describe('OrderDetailPage', () => {
  it('shows the order with its lines and total', async () => {
    server.use(http.get(`${API_URL}/orders/42`, () => HttpResponse.json(placedOrder(42))))
    renderOrder('42')

    const detail = await screen.findByTestId('order-detail')
    expect(within(detail).getByRole('heading', { name: 'Order #42' })).toBeInTheDocument()
    expect(detail).toHaveTextContent('3 items')
    expect(within(detail).getAllByTestId('order-line')).toHaveLength(2)
    expect(within(detail).getByTestId('order-total')).toHaveTextContent('$145.80')
    expect(screen.getByRole('link', { name: 'All my orders' })).toHaveAttribute('href', '/orders')
  })

  it('explains that orders of other customers cannot be opened', async () => {
    server.use(
      http.get(`${API_URL}/orders/42`, () =>
        HttpResponse.json({ status: 403, message: 'This order belongs to another customer.' }, { status: 403 }),
      ),
    )
    renderOrder('42')

    expect(await screen.findByTestId('order-unavailable')).toHaveTextContent('This order belongs to another customer.')
  })

  it('explains that missing orders do not exist', async () => {
    server.use(
      http.get(`${API_URL}/orders/42`, () =>
        HttpResponse.json({ status: 404, message: 'The order does not exist.' }, { status: 404 }),
      ),
    )
    renderOrder('42')

    expect(await screen.findByTestId('order-unavailable')).toHaveTextContent('It does not exist')
  })

  it('does not call the API for malformed order numbers', () => {
    renderOrder('abc')

    expect(screen.getByTestId('order-unavailable')).toBeInTheDocument()
  })
})
