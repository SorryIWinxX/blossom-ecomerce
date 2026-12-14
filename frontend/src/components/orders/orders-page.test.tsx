import { http, HttpResponse } from 'msw'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import OrdersPage from '@/components/orders/orders-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { adminState, API_URL, ordersPage, placedOrder, signedInState } from '@/test/fixtures'

describe('OrdersPage', () => {
  it('lists the orders, newest first, and opens one to show its lines', async () => {
    server.use(
      http.get(`${API_URL}/orders/me`, () =>
        HttpResponse.json(ordersPage([placedOrder(42), placedOrder(7, { total: 26, status: 'SHIPPED' })])),
      ),
    )
    renderWithProviders(<OrdersPage />, { path: '/orders', preloadedState: signedInState })

    const cards = await screen.findAllByTestId('order-card')
    expect(cards).toHaveLength(2)
    expect(screen.getByText('2 orders, newest first.')).toBeInTheDocument()
    expect(within(cards[0]).getByText('Order #42')).toBeInTheDocument()
    expect(within(cards[0]).getByText(/Dec 13, 2026/)).toBeInTheDocument()
    expect(within(cards[0]).getByText('3 items')).toBeInTheDocument()
    expect(within(cards[0]).getByTestId('order-card-total')).toHaveTextContent('$145.80')
    expect(within(cards[1]).getByTestId('order-status')).toHaveTextContent('Shipped')
    // Closed orders do not render their lines.
    expect(screen.queryByTestId('order-line')).not.toBeInTheDocument()

    await userEvent.click(within(cards[0]).getByRole('button', { name: /Order #42/ }))

    const lines = within(cards[0]).getAllByTestId('order-line')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toHaveTextContent('Classic Red Roses')
    expect(lines[0]).toHaveTextContent('2 × $59.90')
    expect(within(lines[0]).getByTestId('order-line-subtotal')).toHaveTextContent('$119.80')
    expect(within(cards[0]).getByTestId('order-total')).toHaveTextContent('$145.80')
    expect(within(cards[0]).getByRole('link', { name: 'Open order #42' })).toHaveAttribute('href', '/orders/42')
  })

  it('reads the page from the URL and moves between pages', async () => {
    const requested: string[] = []
    server.use(
      http.get(`${API_URL}/orders/me`, ({ request }) => {
        const pageNumber = Number(new URL(request.url).searchParams.get('page'))
        requested.push(String(pageNumber))
        return HttpResponse.json(ordersPage([placedOrder(100 - pageNumber)], 25, pageNumber))
      }),
    )
    const { router } = renderWithProviders(<OrdersPage />, { path: '/orders?page=2', preloadedState: signedInState })

    expect(await screen.findByText('Order #99')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Go to page 3' }))

    expect(await screen.findByText('Order #98')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?page=3')
    expect(requested).toEqual(['1', '2'])
  })

  it('invites to shop when there are no orders', async () => {
    server.use(http.get(`${API_URL}/orders/me`, () => HttpResponse.json(ordersPage([]))))
    renderWithProviders(<OrdersPage />, { path: '/orders', preloadedState: signedInState })

    expect(await screen.findByTestId('orders-empty')).toHaveTextContent('No orders yet')
    expect(screen.getByRole('link', { name: 'Browse the shop' })).toHaveAttribute('href', '/products')
  })

  it('offers to retry when the history cannot be loaded', async () => {
    let calls = 0
    server.use(
      http.get(`${API_URL}/orders/me`, () => {
        calls += 1
        return calls === 1
          ? HttpResponse.json({ status: 500, message: 'Something broke.' }, { status: 500 })
          : HttpResponse.json(ordersPage([placedOrder(42)]))
      }),
    )
    renderWithProviders(<OrdersPage />, { path: '/orders', preloadedState: signedInState })

    expect(await screen.findByText('Something broke.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /retry|try again/i }))

    expect(await screen.findByText('Order #42')).toBeInTheDocument()
  })

  it('tells administrators they have no order history', () => {
    renderWithProviders(<OrdersPage />, { path: '/orders', preloadedState: adminState })

    expect(screen.getByText(/administrators have no order history/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Store admin' })).toHaveAttribute('href', '/admin/products')
  })
})
