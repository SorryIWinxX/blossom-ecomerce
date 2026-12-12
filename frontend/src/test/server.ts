import { setupServer } from 'msw/node'

/**
 * Mock Service Worker server for component tests. Each test registers the handlers it needs with
 * `server.use(...)`; unhandled requests fail the test so no call goes unnoticed.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const server = setupServer()
