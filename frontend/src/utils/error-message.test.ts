import { describe, expect, it } from 'vitest'
import { errorMessage } from '@/utils/error-message'

describe('errorMessage', () => {
  it('prefers the message resolved by the backend', () => {
    expect(errorMessage({ status: 400, data: { status: 400, message: 'Name is required.' } }, 'Fallback')).toBe(
      'Name is required.',
    )
  })

  it('explains network failures', () => {
    expect(errorMessage({ status: 'FETCH_ERROR', error: 'TypeError' }, 'Fallback')).toMatch(/could not reach/)
  })

  it('falls back when the error has no usable message', () => {
    expect(errorMessage({ status: 500, data: '<html>' }, 'Fallback')).toBe('Fallback')
    expect(errorMessage({ message: 'boom' }, 'Fallback')).toBe('Fallback')
    expect(errorMessage(undefined, 'Fallback')).toBe('Fallback')
  })
})
