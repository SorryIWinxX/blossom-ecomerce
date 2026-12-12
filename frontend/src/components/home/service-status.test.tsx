import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ServiceStatus from '@/components/home/service-status'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'

const healthUrl = 'http://localhost:3000/api/health'

describe('ServiceStatus', () => {
  it('shows the API and database as online when the backend is up', async () => {
    server.use(
      http.get(healthUrl, () =>
        HttpResponse.json({ status: 'UP', application: 'Blossom', version: '1.0.0', database: 'UP' }),
      ),
    )

    renderWithProviders(<ServiceStatus />)

    expect(screen.getByLabelText('Checking service status')).toBeInTheDocument()
    expect(await screen.findByText('API: online')).toBeInTheDocument()
    expect(screen.getByText('Database: online')).toBeInTheDocument()
    expect(screen.getByText('v1.0.0')).toBeInTheDocument()
  })

  it('shows the backend error message and retries on demand', async () => {
    let calls = 0
    server.use(
      http.get(healthUrl, () => {
        calls += 1
        return calls === 1
          ? HttpResponse.json({ status: 500, message: 'Something broke.' }, { status: 500 })
          : HttpResponse.json({ status: 'UP', application: 'Blossom', version: '1.0.0', database: 'UP' })
      }),
    )

    renderWithProviders(<ServiceStatus />)

    expect(await screen.findByText('Something broke.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('API: online')).toBeInTheDocument()
  })
})
