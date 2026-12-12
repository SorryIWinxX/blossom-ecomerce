import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AccountPage from '@/components/account/account-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, customerSession, signedInState } from '@/test/fixtures'

describe('AccountPage', () => {
  it('loads the profile with the session token', async () => {
    let authorization: string | null = null
    server.use(
      http.get(`${API_URL}/auth/me`, ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json(customerSession.user)
      }),
    )
    renderWithProviders(<AccountPage />, { path: '/account', preloadedState: signedInState })

    expect(screen.getByLabelText('Loading account')).toBeInTheDocument()
    expect(await screen.findByText('Carla Customer')).toBeInTheDocument()
    expect(screen.getByText('customer@blossom.net')).toBeInTheDocument()
    expect(screen.getByText('Customer')).toBeInTheDocument()
    expect(screen.getByText('CC')).toBeInTheDocument()
    expect(authorization).toBe('Bearer customer-token')
  })

  it('expires the session when the API rejects the token', async () => {
    server.use(
      http.get(`${API_URL}/auth/me`, () =>
        HttpResponse.json({ status: 401, message: 'Authentication is required.' }, { status: 401 }),
      ),
    )
    const { store } = renderWithProviders(<AccountPage />, { path: '/account', preloadedState: signedInState })

    expect(await screen.findByText('Authentication is required.')).toBeInTheDocument()
    expect(store.getState().auth).toEqual({ session: null, expired: true })
  })
})
