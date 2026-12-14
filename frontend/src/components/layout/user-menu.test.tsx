import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import UserMenu from '@/components/layout/user-menu'
import { renderWithProviders } from '@/test/render'
import { adminState, signedInState } from '@/test/fixtures'

describe('UserMenu', () => {
  it('offers sign in to visitors', () => {
    renderWithProviders(<UserMenu />)

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })

  it('shows the profile and signs the user out', async () => {
    const { store } = renderWithProviders(<UserMenu />, { path: '/account', preloadedState: signedInState })

    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }))
    expect(screen.getByText('Carla Customer')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'My account' })).toHaveAttribute('href', '/account')
    expect(screen.queryByRole('menuitem', { name: 'Store admin' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(store.getState().auth.session).toBeNull()
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('links administrators to the store admin', async () => {
    renderWithProviders(<UserMenu />, { preloadedState: adminState })

    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }))

    expect(screen.getByRole('menuitem', { name: 'Store admin' })).toHaveAttribute('href', '/admin/products')
  })
})
