import { afterEach, describe, expect, it } from 'vitest'
import { createStore } from '@/app/store'
import { authReducer, defaultAuthState, sessionExpired, signedIn, signedOut } from '@/store/auth-slice'
import { AUTH_STORAGE_KEY, loadSession } from '@/store/auth-storage'
import { customerSession } from '@/test/fixtures'

describe('authReducer', () => {
  it('opens, expires and closes the session', () => {
    const signed = authReducer(defaultAuthState, signedIn(customerSession))
    expect(signed).toEqual({ session: customerSession, expired: false })
    expect(authReducer(signed, sessionExpired())).toEqual({ session: null, expired: true })
    expect(authReducer(signed, signedOut())).toEqual(defaultAuthState)
  })
})

describe('session persistence', () => {
  afterEach(() => sessionStorage.clear())

  it('writes the session to sessionStorage and removes it on sign out', () => {
    const store = createStore()
    store.dispatch(signedIn(customerSession))
    expect(JSON.parse(sessionStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')).toEqual(customerSession)

    store.dispatch(signedOut())
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).toBeNull()
  })

  it('restores a valid session when the app starts', () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(customerSession))
    expect(createStore().getState().auth.session).toEqual(customerSession)
  })

  it('ignores expired or corrupt stored sessions', () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...customerSession, expiresAt: '2000-01-01T00:00:00Z' }))
    expect(loadSession()).toBeNull()

    sessionStorage.setItem(AUTH_STORAGE_KEY, '{not json')
    expect(loadSession()).toBeNull()
  })
})
