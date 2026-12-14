import { http, HttpResponse } from 'msw'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import HeroShowcase from '@/components/home/hero-showcase'
import { API_URL, categories, page, product } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'

describe('HeroShowcase', () => {
  it('shows the newest products in stock, which go to the cart from the home page', async () => {
    const searches: URL[] = []
    server.use(
      http.get(`${API_URL}/products`, ({ request }) => {
        searches.push(new URL(request.url))
        return HttpResponse.json(
          page([
            product(1, 'Peony Blush', { price: 72 }),
            product(2, 'Ceramic Vase', { stock: 0, category: categories[1] }),
            product(3, 'Aloe Vera', { category: categories[1] }),
          ]),
        )
      }),
    )
    const { store } = renderWithProviders(<HeroShowcase />)

    const cards = await screen.findAllByTestId('showcase-product')
    expect(cards.map((card) => within(card).getByRole('link').textContent)).toEqual(['Peony Blush', 'Aloe Vera'])
    expect(within(cards[0]).getByText('$72.00')).toBeInTheDocument()
    expect(within(cards[0]).getByRole('link')).toHaveAttribute('href', '/products/1')
    expect(searches[0].searchParams.get('sort')).toBe('createdAt,desc')

    await userEvent.click(within(cards[1]).getByRole('button', { name: 'Add Aloe Vera to cart' }))
    expect(store.getState().cart.items).toEqual([expect.objectContaining({ productId: 3, quantity: 1 })])
  })

  it('shows nothing when the catalog cannot be reached', async () => {
    server.use(http.get(`${API_URL}/products`, () => HttpResponse.json({ status: 500, message: 'Down' }, { status: 500 })))
    const { container } = renderWithProviders(<HeroShowcase />)

    expect(screen.getByRole('region', { name: 'New in the shop' })).toBeInTheDocument()
    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })
})
