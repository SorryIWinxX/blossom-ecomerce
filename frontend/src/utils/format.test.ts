import { describe, expect, it } from 'vitest'
import { formatPrice } from '@/utils/format'

describe('formatPrice', () => {
  it('shows dollars with two decimals', () => {
    expect(formatPrice(45)).toBe('$45.00')
    expect(formatPrice(1234.5)).toBe('$1,234.50')
  })
})
