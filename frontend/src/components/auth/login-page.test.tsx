import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import LoginPage from '@/components/auth/login-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, customerSession } from '@/test/fixtures'

const fillAndSubmit = async (email: string, password: string): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginPage', () => {
  it('validates the form before calling the API', async () => {
    renderWithProviders(<LoginPage />, { path: '/login' })

    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('shows the API message when the credentials are wrong', async () => {
    server.use(
      http.post(`${API_URL}/auth/login`, () =>
        HttpResponse.json({ status: 401, message: 'Invalid email or password.' }, { status: 401 }),
      ),
    )
    const { store } = renderWithProviders(<LoginPage />, { path: '/login' })

    await fillAndSubmit('customer@blossom.net', 'wrong-password')

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument()
    expect(store.getState().auth.session).toBeNull()
  })

  it('opens the session and returns to the page that asked for it', async () => {
    let body: unknown
    server.use(
      http.post(`${API_URL}/auth/login`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(customerSession)
      }),
    )
    const { store, router } = renderWithProviders(<LoginPage />, {
      path: '/login',
      routes: [{ path: '/account', element: <p>Account screen</p> }],
    })
    // Arrive as PrivateRoute leaves it: with the original location in the router state.
    await router.navigate('/login', { state: { from: { pathname: '/account', search: '' } } })

    await fillAndSubmit(' customer@blossom.net ', 'Customer123!')

    expect(await screen.findByText('Account screen')).toBeInTheDocument()
    expect(body).toEqual({ email: 'customer@blossom.net', password: 'Customer123!' })
    expect(store.getState().auth.session).toEqual(customerSession)
  })

  it('explains that an expired session was closed', () => {
    renderWithProviders(<LoginPage />, { path: '/login', preloadedState: { auth: { session: null, expired: true } } })

    expect(screen.getByText('Your session has expired. Please sign in again.')).toBeInTheDocument()
  })

  it('lets the user reveal the password', async () => {
    renderWithProviders(<LoginPage />, { path: '/login' })

    const password = screen.getByLabelText('Password')
    expect(password).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
  })
})
