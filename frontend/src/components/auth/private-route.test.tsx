import { screen } from '@testing-library/react'
import { useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import PrivateRoute from '@/components/auth/private-route'
import { redirectTarget } from '@/components/auth/redirect-target'
import { renderWithProviders } from '@/test/render'
import { signedInState } from '@/test/fixtures'

/** Login stand-in that shows where it would send the user back to. */
function LoginProbe() {
  return <p>Login, then {redirectTarget(useLocation())}</p>
}

const routes = [
  { element: <PrivateRoute />, children: [{ path: '/account', element: <p>Private content</p> }] },
  { path: '/login', element: <LoginProbe /> },
]

describe('PrivateRoute', () => {
  it('sends anonymous users to the login screen, remembering the page', async () => {
    renderWithProviders(<p>Not found</p>, { path: '/account?tab=orders', routes })

    expect(await screen.findByText('Login, then /account?tab=orders')).toBeInTheDocument()
    expect(screen.queryByText('Private content')).not.toBeInTheDocument()
  })

  it('renders the page for signed-in users', async () => {
    renderWithProviders(<p>Not found</p>, { path: '/account', routes, preloadedState: signedInState })

    expect(await screen.findByText('Private content')).toBeInTheDocument()
  })
})
