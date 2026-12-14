import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import AppLayout from '@/components/layout/app-layout'
import UserMenu from '@/components/layout/user-menu'
import { renderWithProviders } from '@/test/render'
import { adminState, signedInState } from '@/test/fixtures'

describe('UserMenu', () => {
  it('offers sign in to visitors', () => {
    renderWithProviders(<UserMenu />)

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })

  it('shows the profile and signs the user out from a private page', async () => {
    const { store, router } = renderWithProviders(<p>Unknown route</p>, {
      path: '/account',
      preloadedState: signedInState,
      routes: [
        {
          element: <AppLayout />,
          children: [
            { path: '/', element: <p>Home page</p> },
            { path: '/account', element: <p>Account page</p> },
          ],
        },
      ],
    })

    await userEvent.click(screen.getByRole('button', { name: /^Account menu/ }))
    expect(screen.getByText('Carla Customer')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'My account' })).toHaveAttribute('href', '/account')
    expect(screen.getByRole('menuitem', { name: 'My orders' })).toHaveAttribute('href', '/orders')
    expect(screen.queryByRole('menuitem', { name: 'Store admin' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    await waitFor(() => expect(store.getState().auth.session).toBeNull())
    expect(router.state.location.pathname).toBe('/')
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('signs out at once on the home page', async () => {
    const { store } = renderWithProviders(<UserMenu />, { preloadedState: signedInState })

    await userEvent.click(screen.getByRole('button', { name: /^Account menu/ }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(store.getState().auth.session).toBeNull()
  })

  it('links administrators to the store admin', async () => {
    renderWithProviders(<UserMenu />, { preloadedState: adminState })

    await userEvent.click(screen.getByRole('button', { name: /^Account menu/ }))

    expect(screen.getByRole('menuitem', { name: 'Store admin' })).toHaveAttribute('href', '/admin/products')
    // Administrators place no orders.
    expect(screen.queryByRole('menuitem', { name: 'My orders' })).not.toBeInTheDocument()
  })
})
