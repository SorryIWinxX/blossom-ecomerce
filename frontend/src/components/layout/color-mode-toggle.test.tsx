import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import ColorModeToggle from '@/components/layout/color-mode-toggle'
import { renderWithProviders } from '@/test/render'

describe('ColorModeToggle', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })

  it('switches between light and dark and remembers the choice', async () => {
    renderWithProviders(<ColorModeToggle />)

    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(await screen.findByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('mui-mode')).toBe('dark')

    await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(await screen.findByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('light')
  })
})
