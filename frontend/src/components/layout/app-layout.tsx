import { Suspense, type ReactElement } from 'react'
import { Outlet } from 'react-router'
import Box from '@mui/material/Box'
import AppFooter from '@/components/layout/app-footer'
import AppHeader from '@/components/layout/app-header'
import PageLoader from '@/components/ui/page-loader'

/**
 * Single layout shared by every route: header, lazily loaded screen and footer.
 *
 * @returns the page shell.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AppLayout(): ReactElement {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <AppHeader />
      <Box component="main" sx={{ flex: 1 }}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </Box>
      <AppFooter />
    </Box>
  )
}
