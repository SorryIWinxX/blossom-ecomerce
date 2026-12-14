import { useCallback, useEffect, useState, type ReactElement } from 'react'
import { Outlet, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import ViewSidebarOutlinedIcon from '@mui/icons-material/ViewSidebarOutlined'
import type { AdminOutletContext } from '@/components/admin/admin-context'
import { ADMIN_SECTIONS } from '@/components/admin/admin-sections'
import AdminSidebar from '@/components/admin/admin-sidebar'
import SkipLink, { MAIN_CONTENT_ID } from '@/components/ui/skip-link'
import ColorModeToggle from '@/components/layout/color-mode-toggle'

/** Width of the sidebar, open and collapsed to icons (one 40 px column plus 8 px on each side). */
const SIDEBAR_WIDTH = { expanded: 256, collapsed: 56 } as const

/** `localStorage` key remembering whether the sidebar is collapsed. */
export const SIDEBAR_STORAGE_KEY = 'blossom-admin-sidebar'

/**
 * Frame of the store admin, without the shop's app bar and footer: a sidebar on the left and the open section in an
 * inset panel with its own top bar (sidebar toggle, breadcrumb and colour mode).
 *
 * <p>
 * On desktop the sidebar collapses to icons from the toggle or with Ctrl/⌘ + B, and the choice is remembered; on
 * phones it opens over the page. Saved changes are confirmed in a snackbar that sections reach through
 * `useAdminNotify`.
 * </p>
 *
 * @returns the admin layout.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function AdminLayout(): ReactElement {
  const theme = useTheme()
  const desktop = useMediaQuery(theme.breakpoints.up('md'))
  const roomForTrail = useMediaQuery(theme.breakpoints.up('sm'))
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const context: AdminOutletContext = { notify: setNotice }
  const section = ADMIN_SECTIONS.find((candidate) => pathname.startsWith(candidate.to))

  const toggleSidebar = useCallback((): void => {
    if (!desktop) {
      setMobileOpen((open) => !open)
      return
    }
    setCollapsed((current) => {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, current ? 'expanded' : 'collapsed')
      return !current
    })
  }, [desktop])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleSidebar])

  const width = collapsed ? SIDEBAR_WIDTH.collapsed : SIDEBAR_WIDTH.expanded

  return (
    <Box sx={{ display: 'flex', height: '100dvh', bgcolor: 'background.default' }}>
      <SkipLink />
      <Box
        component="aside"
        data-testid="admin-sidebar"
        data-state={collapsed ? 'collapsed' : 'expanded'}
        sx={{
          display: { xs: 'none', md: 'block' },
          width,
          flexShrink: 0,
          // Contents keep their place and fade; the sidebar clips them while it grows or shrinks.
          overflow: 'hidden',
          transition: theme.transitions.create('width', { duration: theme.transitions.duration.shorter }),
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        }}
      >
        <AdminSidebar collapsed={collapsed} />
      </Box>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { md: 'none' } }}
        slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH.expanded, bgcolor: 'background.default' } } }}
      >
        <AdminSidebar collapsed={false} onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box sx={{ flex: 1, minWidth: 0, p: { md: 1 }, pl: { md: 0 } }}>
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.paper',
            borderRadius: { md: '16px' },
            border: { md: 1 },
            borderColor: { md: 'divider' },
            boxShadow: { md: 1 },
            overflow: 'hidden',
          }}
        >
          <Stack
            component="header"
            direction="row"
            useFlexGap
            spacing={1}
            sx={{ height: 56, px: { xs: 1.5, md: 2 }, alignItems: 'center', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
          >
            <Tooltip title="Toggle sidebar (Ctrl+B)">
              <IconButton aria-label="Toggle sidebar" size="small" onClick={toggleSidebar}>
                <ViewSidebarOutlinedIcon fontSize="small" sx={{ transform: 'scaleX(-1)' }} />
              </IconButton>
            </Tooltip>
            <Divider orientation="vertical" sx={{ height: 18, alignSelf: 'center', mx: 0.5 }} />
            <Breadcrumbs aria-label="Breadcrumb" sx={{ fontSize: '0.92rem' }}>
              {/* Left out, not hidden, on phones: a hidden crumb would leave its separator behind. */}
              {roomForTrail && (
                <Typography color="text.secondary" sx={{ fontSize: 'inherit' }}>
                  Store admin
                </Typography>
              )}
              {section && (
                <Typography color="text.primary" aria-current="page" sx={{ fontSize: 'inherit', fontWeight: 600 }}>
                  {section.label}
                </Typography>
              )}
            </Breadcrumbs>
            <Box sx={{ ml: 'auto' }}>
              <ColorModeToggle />
            </Box>
          </Stack>
          <Box
            component="main"
            id={MAIN_CONTENT_ID}
            tabIndex={-1}
            sx={{ flex: 1, overflow: 'auto', outline: 'none', px: { xs: 2, sm: 3, md: 4 }, py: { xs: 3, md: 4 } }}
          >
            <Outlet context={context} />
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={notice !== null}
        autoHideDuration={4000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setNotice(null)} sx={{ width: '100%' }}>
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  )
}
