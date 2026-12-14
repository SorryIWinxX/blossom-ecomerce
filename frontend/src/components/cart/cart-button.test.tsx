import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CartButton from '@/components/cart/cart-button'
import { renderWithProviders } from '@/test/render'
import { cartItem } from '@/test/fixtures'

describe('CartButton', () => {
  it('links to the cart and counts the units in it', () => {
    renderWithProviders(<CartButton />, {
      preloadedState: { cart: { items: [cartItem(1, 'Roses', { quantity: 2 }), cartItem(2, 'Vase')] } },
    })

    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toHaveAttribute('href', '/cart')
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3')
  })

  it('says when the cart is empty', () => {
    renderWithProviders(<CartButton />)

    expect(screen.getByRole('link', { name: 'Cart, empty' })).toBeInTheDocument()
  })
})
