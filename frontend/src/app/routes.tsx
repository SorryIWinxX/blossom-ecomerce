import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import AppLayout from '@/components/layout/app-layout'
import PageLoader from '@/components/ui/page-loader'

/** Screens of the shop, rendered inside {@link AppLayout} (app bar and footer). */
const shopRoutes: RouteObject[] = [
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
        path: 'orders',
        lazy: async () => ({ Component: (await import('@/components/orders/orders-page')).default }),
      },
      {
        path: 'orders/:orderId',
        lazy: async () => ({ Component: (await import('@/components/orders/order-detail-page')).default }),
      },
    ],
  },
  {
    path: '*',
    lazy: async () => ({ Component: (await import('@/components/not-found/not-found-page')).default }),
  },
]

/**
 * Store admin. It has its own layout (sidebar, no shop app bar); the guards check the session first and then the
 * role, and the API checks the role again on every call.
 */
const adminRoute: RouteObject = {
  path: 'admin',
  lazy: async () => ({ Component: (await import('@/components/auth/private-route')).default }),
  children: [
    {
      lazy: async () => ({ Component: (await import('@/components/admin/admin-route')).default }),
      children: [
        {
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
}

/**
 * Route table. Each screen is code-split through the router's `lazy` loader. Shop screens share {@link AppLayout};
 * the store admin uses its own layout. {@link PageLoader} covers the first download.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export const routes: RouteObject[] = [
  {
    hydrateFallbackElement: <PageLoader />,
    children: [{ element: <AppLayout />, children: shopRoutes }, adminRoute],
  },
]

/** Browser router used by the running application. */
export const router = createBrowserRouter(routes)
