import type { ReactElement, ReactNode } from 'react'
import { Outlet } from 'react-router'
import Box from '@mui/material/Box'
import { useCompleteSignOut } from '@/components/auth/sign-out'
import AppFooter from '@/components/layout/app-footer'
import SkipLink, { MAIN_CONTENT_ID } from '@/components/ui/skip-link'
import AppHeader from '@/components/layout/app-header'

/** Properties of {@link AppLayout}. */
interface AppLayoutProps {
  /** Content to show instead of the nested route, for pages rendered outside the shop routes. */
  readonly children?: ReactNode
}

/**
 * Shop layout: app bar, page and footer. It also completes sign-outs requested from any screen.
 *
 * @param props optional content in place of the nested route.
 * @returns the shop layout.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function AppLayout({ children }: AppLayoutProps): ReactElement {
  useCompleteSignOut()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <SkipLink />
      <AppHeader />
      <Box component="main" id={MAIN_CONTENT_ID} tabIndex={-1} sx={{ flex: 1, outline: 'none' }}>
        {children ?? <Outlet />}
      </Box>
      <AppFooter />
    </Box>
  )
}
