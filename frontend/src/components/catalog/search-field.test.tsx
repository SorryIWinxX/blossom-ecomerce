import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import SearchField, { SEARCH_DEBOUNCE_MS } from '@/components/catalog/search-field'

describe('SearchField', () => {
  it('searches once the user stops typing', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const onSearch = vi.fn()
    render(<SearchField value="" onSearch={onSearch} />)

    await userEvent.type(screen.getByLabelText('Search products'), 'rose')
    expect(onSearch).not.toHaveBeenCalled()

    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS)
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('rose')
    vi.useRealTimers()
  })

  it('searches at once on Enter', async () => {
    const onSearch = vi.fn()
    render(<SearchField value="" onSearch={onSearch} />)

    await userEvent.type(screen.getByLabelText('Search products'), 'tulip{Enter}')

    expect(onSearch).toHaveBeenCalledWith('tulip')
  })

  it('searches at once when the field loses the focus, so closing the phone drawer keeps the search', () => {
    const onSearch = vi.fn()
    render(<SearchField value="" onSearch={onSearch} />)
    const field = screen.getByLabelText('Search products')

    fireEvent.change(field, { target: { value: 'cactus' } })
    fireEvent.blur(field)

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('cactus')
  })

  it('does not search again when nothing changed', () => {
    const onSearch = vi.fn()
    render(<SearchField value="rose" onSearch={onSearch} />)

    fireEvent.blur(screen.getByLabelText('Search products'))

    expect(onSearch).not.toHaveBeenCalled()
  })
})
