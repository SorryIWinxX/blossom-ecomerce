import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ProductDetailPage from '@/components/product-detail/product-detail-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, product } from '@/test/fixtures'

/** Renders the detail page under its real route. */
const renderDetail = (path: string) =>
  renderWithProviders(<p>Unknown route</p>, { path, routes: [{ path: '/products/:productId', element: <ProductDetailPage /> }] })

describe('ProductDetailPage', () => {
  it('shows the product with its category, price and availability', async () => {
    server.use(
      http.get(`${API_URL}/products/7`, () =>
        HttpResponse.json(product(7, 'Fiddle Leaf Fig', { price: 89, stock: 8, category: { id: 2, name: 'Indoor Plants' } })),
      ),
    )
    renderDetail('/products/7')

    expect(screen.getByLabelText('Loading product')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Fiddle Leaf Fig' })).toBeInTheDocument()
    expect(screen.getByText('$89.00')).toBeInTheDocument()
    expect(screen.getByText('Only 8 left')).toBeInTheDocument()
    expect(screen.getByText('8 units available')).toBeInTheDocument()
    expect(screen.getByText('Fiddle Leaf Fig description')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Fiddle Leaf Fig' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Indoor Plants' })[0]).toHaveAttribute('href', '/products?category=2')
  })

  it('shows a friendly page for unknown products', async () => {
    server.use(
      http.get(`${API_URL}/products/999`, () =>
        HttpResponse.json({ status: 404, message: 'The product does not exist.' }, { status: 404 }),
      ),
    )
    renderDetail('/products/999')

    expect(await screen.findByTestId('product-not-found')).toHaveTextContent('This product is not available')
    expect(screen.getByRole('link', { name: 'Back to the shop' })).toHaveAttribute('href', '/products')
  })

  it('does not call the API for malformed ids', () => {
    renderDetail('/products/abc')

    expect(screen.getByTestId('product-not-found')).toBeInTheDocument()
  })

  it('adds the chosen quantity to the cart, up to the units left', async () => {
    server.use(http.get(`${API_URL}/products/5`, () => HttpResponse.json(product(5, 'Peace Lily', { stock: 3 }))))
    const { store } = renderDetail('/products/5')

    await userEvent.click(await screen.findByRole('button', { name: 'Increase Peace Lily' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))

    expect(store.getState().cart.items).toMatchObject([{ productId: 5, quantity: 2 }])
    expect(await screen.findByText('Added to your cart.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart')
    expect(screen.getByTestId('in-cart')).toHaveTextContent('2 in your cart.')
    // Only one unit is left to add.
    expect(screen.getByRole('button', { name: 'Increase Peace Lily' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(screen.getByTestId('in-cart')).toHaveTextContent('3 in your cart, which is all we have.')
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeDisabled()
  })

  it('cannot add products that are out of stock', async () => {
    server.use(http.get(`${API_URL}/products/6`, () => HttpResponse.json(product(6, 'Bud Vase', { stock: 0 }))))
    renderDetail('/products/6')

    expect(await screen.findByRole('button', { name: 'Out of stock' })).toBeDisabled()
  })
})
