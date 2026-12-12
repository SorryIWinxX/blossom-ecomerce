import { describe, expect, it } from 'vitest'
import { initials } from '@/utils/initials'

describe('initials', () => {
  it('takes the first letters of the first and last words', () => {
    expect(initials('carla  maría customer')).toBe('CC')
    expect(initials('Ana')).toBe('A')
    expect(initials('   ')).toBe('?')
  })
})
