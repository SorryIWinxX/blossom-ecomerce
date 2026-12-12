import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { ThemeProvider } from '@mui/material/styles'
import { render, type RenderResult } from '@testing-library/react'
import { createStore } from '@/app/store'
import { theme } from '@/app/theme'

/**
 * Renders a screen with a fresh store, the theme and an in-memory router, as the application does.
 *
 * @param ui element to render.
 * @param path initial URL.
 * @returns the Testing Library render result.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function renderWithProviders(ui: ReactElement, path = '/'): RenderResult {
  const router = createMemoryRouter([{ path: '*', element: ui }], { initialEntries: [path] })
  return render(
    <Provider store={createStore()}>
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>,
  )
}
