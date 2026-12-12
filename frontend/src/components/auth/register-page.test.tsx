import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import RegisterPage from '@/components/auth/register-page'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { API_URL, customerSession } from '@/test/fixtures'

const fill = async (fields: Record<string, string>): Promise<void> => {
  for (const [label, value] of Object.entries(fields)) {
    await userEvent.type(screen.getByLabelText(label), value)
  }
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
}

const valid = {
  'Full name': 'Ana Gómez',
  Email: 'ana@example.com',
  Password: 'Secret123!',
  'Confirm password': 'Secret123!',
}

describe('RegisterPage', () => {
  it('requires matching passwords of at least 8 characters', async () => {
    renderWithProviders(<RegisterPage />, { path: '/register' })

    await fill({ ...valid, Password: 'short', 'Confirm password': 'other' })

    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
  })

  it('shows the conflict message when the email is taken', async () => {
    server.use(
      http.post(`${API_URL}/auth/register`, () =>
        HttpResponse.json({ status: 409, message: 'An account with this email already exists.' }, { status: 409 }),
      ),
    )
    renderWithProviders(<RegisterPage />, { path: '/register' })

    await fill(valid)

    expect(await screen.findByText('An account with this email already exists.')).toBeInTheDocument()
  })

  it('creates the account without the confirmation and signs it in', async () => {
    let body: unknown
    server.use(
      http.post(`${API_URL}/auth/register`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(customerSession, { status: 201 })
      }),
    )
    const { store } = renderWithProviders(<RegisterPage />, {
      path: '/register',
      routes: [{ path: '/', element: <p>Home screen</p> }],
    })

    await fill(valid)

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
    expect(body).toEqual({ fullName: 'Ana Gómez', email: 'ana@example.com', password: 'Secret123!' })
    expect(store.getState().auth.session).toEqual(customerSession)
  })
})
