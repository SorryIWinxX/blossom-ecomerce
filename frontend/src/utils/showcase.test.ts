import { describe, expect, it } from 'vitest'
import { categories, product } from '@/test/fixtures'
import { pickShowcase } from '@/utils/showcase'

const [bouquets, succulents] = categories
const gifts = { id: 5, name: 'Gifts' }

describe('pickShowcase', () => {
  it('prefers one product per category and skips the sold-out ones', () => {
    const newest = [
      product(1, 'Peony Blush', { category: bouquets }),
      product(2, 'Spring Tulips', { category: bouquets }),
      product(3, 'Jade Plant', { category: succulents, stock: 0 }),
      product(4, 'Aloe Vera', { category: succulents }),
      product(5, 'Ceramic Vase', { category: gifts }),
    ]

    expect(pickShowcase(newest).map((picked) => picked.name)).toEqual(['Peony Blush', 'Aloe Vera', 'Ceramic Vase'])
  })

  it('fills the remaining places with the next newest products', () => {
    const newest = [product(1, 'Peony Blush'), product(2, 'Spring Tulips'), product(3, 'Red Roses'), product(4, 'Lilies')]

    expect(pickShowcase(newest).map((picked) => picked.name)).toEqual(['Peony Blush', 'Spring Tulips', 'Red Roses'])
  })
})
