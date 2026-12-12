import type { RootState } from '@/app/store'
import type { AuthResponse } from '@/payloads/responses/auth'

/** Base URL of the API in tests (jsdom runs on http://localhost:3000). */
export const API_URL = 'http://localhost:3000/api'

/** Session of the demo customer, valid for one hour. */
export const customerSession: AuthResponse = {
  token: 'customer-token',
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
  user: { id: 2, email: 'customer@blossom.net', fullName: 'Carla Customer', role: 'CUSTOMER' },
}

/** Store state of a signed-in customer. */
export const signedInState: Partial<RootState> = { auth: { session: customerSession, expired: false } }
