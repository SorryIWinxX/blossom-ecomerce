import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AdminRoute from '@/components/admin/admin-route'
import { renderWithProviders } from '@/test/render'
import { adminState, signedInState } from '@/test/fixtures'

/** Renders the guard around a stand-in admin screen. */
const renderGuard = (preloadedState: typeof adminState) =>
  renderWithProviders(<p>Unknown route</p>, {
    path: '/admin',
    preloadedState,
    routes: [{ element: <AdminRoute />, children: [{ path: '/admin', element: <p>Admin screen</p> }] }],
  })

describe('AdminRoute', () => {
  it('lets administrators in', () => {
    renderGuard(adminState)

    expect(screen.getByText('Admin screen')).toBeInTheDocument()
  })

  it('explains to customers that the area is for administrators', () => {
    renderGuard(signedInState)

    expect(screen.getByTestId('admin-only')).toHaveTextContent('Admins only')
    expect(screen.queryByText('Admin screen')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the shop' })).toHaveAttribute('href', '/products')
  })
})
