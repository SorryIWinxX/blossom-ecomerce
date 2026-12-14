import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import QuickAddButton from '@/components/cart/quick-add-button'
import { cartItem, product } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

describe('QuickAddButton', () => {
  it('adds one unit per click, counts it and offers the cart', async () => {
    const { store } = renderWithProviders(<QuickAddButton product={product(1, 'Classic Red Roses')} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add Classic Red Roses to cart' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add Classic Red Roses to cart, 1 in your cart' }))

    expect(store.getState().cart.items).toEqual([expect.objectContaining({ productId: 1, quantity: 2 })])
    expect(within(screen.getByTestId('quick-add-count')).getByText('2')).toBeInTheDocument()
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Classic Red Roses added to your cart.')
    expect(within(alert).getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart')
  })

  it('is disabled when the product is sold out', () => {
    renderWithProviders(<QuickAddButton product={product(2, 'Ceramic Bud Vase', { stock: 0 })} />)

    expect(screen.getByRole('button', { name: 'Ceramic Bud Vase is out of stock' })).toBeDisabled()
  })

  it('is disabled once every unit left is in the cart', () => {
    renderWithProviders(<QuickAddButton product={product(3, 'Peony Blush', { stock: 2 })} />, {
      preloadedState: { cart: { items: [cartItem(3, 'Peony Blush', { stock: 2, quantity: 2 })] } },
    })

    expect(screen.getByRole('button', { name: 'All 2 Peony Blush left are in your cart' })).toBeDisabled()
  })
})
