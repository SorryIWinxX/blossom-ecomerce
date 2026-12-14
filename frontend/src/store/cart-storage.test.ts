import { describe, expect, it } from 'vitest'
import { createStore } from '@/app/store'
import { itemAdded } from '@/store/cart-slice'
import { CART_STORAGE_KEY, loadCart, saveCart } from '@/store/cart-storage'
import { cartItem, product } from '@/test/fixtures'

describe('cart storage', () => {
  it('saves the cart on every change and forgets it when empty', () => {
    const store = createStore()
    store.dispatch(itemAdded({ product: product(1, 'Roses'), quantity: 2 }))

    expect(loadCart().items).toMatchObject([{ productId: 1, name: 'Roses', quantity: 2 }])
    saveCart({ items: [] })
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })

  it('restores the saved cart when the app starts', () => {
    saveCart({ items: [cartItem(3, 'Tulips', { quantity: 4 })] })

    expect(createStore().getState().cart.items).toEqual([cartItem(3, 'Tulips', { quantity: 4 })])
  })

  it('drops unreadable data instead of failing', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{not json')
    expect(loadCart().items).toEqual([])

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ items: [cartItem(1, 'Ok'), { productId: 'x' }, cartItem(2, 'Too many', { quantity: 500 }), null] }),
    )
    expect(loadCart().items.map((item) => item.name)).toEqual(['Ok'])

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items: 'nope' }))
    expect(loadCart().items).toEqual([])
  })
})
