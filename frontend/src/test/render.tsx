import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { createMemoryRouter, type RouteObject } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ThemeProvider } from '@mui/material/styles'
import { render, type RenderResult } from '@testing-library/react'
import { createStore, type AppStore, type RootState } from '@/app/store'
import { theme } from '@/app/theme'

/** Options of {@link renderWithProviders}. */
interface RenderOptions {
  /** Initial URL. */
  readonly path?: string
  /** Initial store state, for example a signed-in session. */
  readonly preloadedState?: Partial<RootState>
  /** Extra routes matched before the catch-all route that renders the screen under test. */
  readonly routes?: RouteObject[]
}

/** Render result plus the store and router used, so tests can inspect them. */
type ProvidersResult = RenderResult & {
  readonly store: AppStore
  readonly router: ReturnType<typeof createMemoryRouter>
}

/**
 * Renders a screen with a fresh store, the theme and an in-memory router, as the application does.
 *
 * @param ui element rendered for any URL not matched by `routes`.
 * @param options initial URL, store state and extra routes.
 * @returns the Testing Library render result, the store and the router.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function renderWithProviders(
  ui: ReactElement,
  { path = '/', preloadedState = {}, routes = [] }: RenderOptions = {},
): ProvidersResult {
  const store = createStore(preloadedState)
  const router = createMemoryRouter([...routes, { path: '*', element: ui }], { initialEntries: [path] })
  const result = render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>,
  )
  return { ...result, store, router }
}
