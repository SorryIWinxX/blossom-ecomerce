import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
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
})
