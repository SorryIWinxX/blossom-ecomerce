import { describe, expect, it } from 'vitest'
import { createStore } from '@/app/store'
import {
  cartCleared,
  itemAdded,
  itemRemoved,
  quantityChanged,
  selectCartCount,
  selectCartItems,
  selectCartQuantityOf,
  selectCartTotal,
} from '@/store/cart-slice'
import { product } from '@/test/fixtures'

describe('cart slice', () => {
  it('adds products and joins repeated additions, never above the stock', () => {
    const store = createStore({})
    store.dispatch(itemAdded({ product: product(1, 'Roses', { stock: 5 }), quantity: 2 }))
    store.dispatch(itemAdded({ product: product(2, 'Vase', { stock: 30 }), quantity: 1 }))
    store.dispatch(itemAdded({ product: product(1, 'Roses', { stock: 5 }), quantity: 4 }))

    const state = store.getState()
    expect(selectCartItems(state).map((item) => [item.name, item.quantity])).toEqual([
      ['Roses', 5],
      ['Vase', 1],
    ])
    expect(selectCartCount(state)).toBe(6)
    expect(selectCartQuantityOf(state, 1)).toBe(5)
    expect(selectCartQuantityOf(state, 9)).toBe(0)
  })

  it('ignores products without stock', () => {
    const store = createStore({})
    store.dispatch(itemAdded({ product: product(1, 'Vase', { stock: 0 }), quantity: 1 }))

    expect(selectCartItems(store.getState())).toEqual([])
  })

  it('keeps changed quantities between 1 and the stock', () => {
    const store = createStore({})
    store.dispatch(itemAdded({ product: product(1, 'Roses', { stock: 4 }), quantity: 1 }))

    store.dispatch(quantityChanged({ productId: 1, quantity: 9 }))
    expect(selectCartQuantityOf(store.getState(), 1)).toBe(4)
    store.dispatch(quantityChanged({ productId: 1, quantity: 0 }))
    expect(selectCartQuantityOf(store.getState(), 1)).toBe(1)
    store.dispatch(quantityChanged({ productId: 7, quantity: 3 }))
    expect(selectCartCount(store.getState())).toBe(1)
  })

  it('adds up the total in cents and empties the cart', () => {
    const store = createStore({})
    store.dispatch(itemAdded({ product: product(1, 'A', { price: 0.1 }), quantity: 1 }))
    store.dispatch(itemAdded({ product: product(2, 'B', { price: 0.2 }), quantity: 1 }))
    store.dispatch(itemAdded({ product: product(3, 'C', { price: 59.9 }), quantity: 3 }))
    expect(selectCartTotal(store.getState())).toBe(180)

    store.dispatch(itemRemoved(3))
    expect(selectCartTotal(store.getState())).toBe(0.3)
    store.dispatch(cartCleared())
    expect(selectCartCount(store.getState())).toBe(0)
  })
})
