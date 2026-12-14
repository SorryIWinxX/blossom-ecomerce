import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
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
        path: 'products',
        lazy: async () => ({ Component: (await import('@/components/catalog/catalog-page')).default }),
      },
      {
        path: 'products/:productId',
        lazy: async () => ({ Component: (await import('@/components/product-detail/product-detail-page')).default }),
      },
      {
        path: 'cart',
        lazy: async () => ({ Component: (await import('@/components/cart/cart-page')).default }),
      },
      {
        path: 'login',
        lazy: async () => ({ Component: (await import('@/components/auth/login-page')).default }),
      },
      {
        path: 'register',
        lazy: async () => ({ Component: (await import('@/components/auth/register-page')).default }),
      },
      {
        // Everything nested here requires a session.
        lazy: async () => ({ Component: (await import('@/components/auth/private-route')).default }),
        children: [
          {
            path: 'account',
            lazy: async () => ({ Component: (await import('@/components/account/account-page')).default }),
          },
          {
            // Only administrators get past this guard; the API checks the role as well.
            lazy: async () => ({ Component: (await import('@/components/admin/admin-route')).default }),
            children: [
              {
                path: 'admin',
                lazy: async () => ({ Component: (await import('@/components/admin/admin-layout')).default }),
                children: [
                  { index: true, element: <Navigate to="products" replace /> },
                  {
                    path: 'products',
                    lazy: async () => ({ Component: (await import('@/components/admin/admin-products')).default }),
                  },
                  {
                    path: 'categories',
                    lazy: async () => ({ Component: (await import('@/components/admin/admin-categories')).default }),
                  },
                ],
              },
            ],
          },
        ],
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
