import { http, HttpResponse } from 'msw'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import CatalogPage from '@/components/catalog/catalog-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, categories, page, product } from '@/test/fixtures'

/** Serves the categories and records every product search the page makes. */
const mockCatalog = (respond: (url: URL) => ReturnType<typeof HttpResponse.json>) => {
  const searches: URL[] = []
  server.use(
    http.get(`${API_URL}/categories`, () => HttpResponse.json(categories)),
    http.get(`${API_URL}/products`, ({ request }) => {
      const url = new URL(request.url)
      searches.push(url)
      return respond(url)
    }),
  )
  return searches
}

describe('CatalogPage', () => {
  it('shows skeletons, then the products with their price and stock', async () => {
    mockCatalog(() =>
      HttpResponse.json(page([product(1, 'Classic Red Roses', { price: 59.9 }), product(2, 'Ceramic Bud Vase', { stock: 0 })])),
    )
    renderWithProviders(<CatalogPage />, { path: '/products' })

    expect(screen.getByLabelText('Loading products')).toBeInTheDocument()
    const cards = await screen.findAllByTestId('product-card')
    expect(cards).toHaveLength(2)
    expect(within(cards[0]).getByText('$59.90')).toBeInTheDocument()
    expect(within(cards[1]).getByText('Out of stock')).toBeInTheDocument()
    expect(within(cards[0]).getByRole('link')).toHaveAttribute('href', '/products/1')
    expect(screen.getByTestId('catalog-count')).toHaveTextContent('2 products')
  })

  it('reads the filters from the URL and sends them to the API', async () => {
    const searches = mockCatalog(() => HttpResponse.json(page([product(1, 'Jade Plant')])))
    renderWithProviders(<CatalogPage />, { path: '/products?q=jade&category=3&min=10&max=40&sort=price,desc&page=2' })

    await screen.findByText('Jade Plant')
    const params = Object.fromEntries(searches[0].searchParams)
    expect(params).toEqual({
      name: 'jade',
      'category-id': '3',
      'min-price': '10',
      'max-price': '40',
      sort: 'price,desc',
      page: '1',
      size: '12',
    })
    expect(screen.getByRole('button', { name: 'Succulents' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Search products')).toHaveValue('jade')
  })

  it('filters by category and writes it to the URL', async () => {
    const searches = mockCatalog(() => HttpResponse.json(page([product(1, 'Aloe Vera')])))
    const { router } = renderWithProviders(<CatalogPage />, { path: '/products' })

    await userEvent.click(await screen.findByRole('button', { name: 'Succulents' }))

    await waitFor(() => expect(router.state.location.search).toBe('?category=3'))
    await waitFor(() => expect(searches.at(-1)?.searchParams.get('category-id')).toBe('3'))
  })

  it('searches by name once the user stops typing', async () => {
    const searches = mockCatalog(() => HttpResponse.json(page([product(1, 'Peace Lily')])))
    const { router } = renderWithProviders(<CatalogPage />, { path: '/products' })
    await screen.findByText('Peace Lily')

    await userEvent.type(screen.getByLabelText('Search products'), 'lily')

    await waitFor(() => expect(router.state.location.search).toBe('?q=lily'))
    // One search on load and one after the pause: no request per keystroke.
    await waitFor(() => expect(searches).toHaveLength(2))
    expect(searches[1].searchParams.get('name')).toBe('lily')
  })

  it('shows an empty state that clears the filters', async () => {
    mockCatalog((url) => HttpResponse.json(page(url.searchParams.has('name') ? [] : [product(1, 'Snake Plant')])))
    const { router } = renderWithProviders(<CatalogPage />, { path: '/products?q=orchid' })

    expect(await screen.findByTestId('catalog-empty')).toHaveTextContent('No flowers match your search')
    await userEvent.click(within(screen.getByTestId('catalog-empty')).getByRole('button', { name: 'Clear filters' }))

    expect(await screen.findByText('Snake Plant')).toBeInTheDocument()
    expect(router.state.location.search).toBe('')
  })

  it('pages through the results', async () => {
    const searches = mockCatalog((url) =>
      HttpResponse.json({ ...page([product(1, `Product page ${url.searchParams.get('page') ?? '0'}`)], 20) }),
    )
    const { router } = renderWithProviders(<CatalogPage />, { path: '/products' })
    await screen.findByText('Product page 0')

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 2' }))

    expect(await screen.findByText('Product page 1')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?page=2')
    expect(searches.at(-1)?.searchParams.get('page')).toBe('1')
  })

  it('shows the API error with a retry', async () => {
    let calls = 0
    mockCatalog(() => {
      calls += 1
      return calls === 1
        ? HttpResponse.json({ status: 400, message: 'The minimum price cannot be greater than the maximum price.' }, { status: 400 })
        : HttpResponse.json(page([product(1, 'Pothos Golden')]))
    })
    renderWithProviders(<CatalogPage />, { path: '/products' })

    expect(await screen.findByText('The minimum price cannot be greater than the maximum price.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Pothos Golden')).toBeInTheDocument()
  })
})
