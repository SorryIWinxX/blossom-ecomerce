import { createBrowserRouter, type RouteObject } from 'react-router'
import AppLayout from '@/components/layout/app-layout'
import PageLoader from '@/components/ui/page-loader'

/**
 * Route table. Each screen is code-split through the router's `lazy` loader and rendered inside the shared
 * {@link AppLayout}; {@link PageLoader} covers the first download.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/components/home/home-page')).default }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('@/components/not-found/not-found-page')).default }),
      },
    ],
  },
]

/** Browser router used by the running application. */
export const router = createBrowserRouter(routes)
