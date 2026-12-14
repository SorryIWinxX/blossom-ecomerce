import { useState, type ReactElement } from 'react'
import { NavLink, Outlet, Link as RouterLink, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import type { AdminOutletContext } from '@/components/admin/admin-context'

/** Width of the admin drawer. */
const DRAWER_WIDTH = 260

/** Height of the app bar on desktop, where the drawer starts. */
const APP_BAR_HEIGHT = 72

/** Sections of the store admin, in menu order. */
const SECTIONS = [
  { to: '/admin/products', label: 'Products', icon: <Inventory2RoundedIcon /> },
  { to: '/admin/categories', label: 'Categories', icon: <CategoryRoundedIcon /> },
] as const

/** Properties of {@link AdminMenu}. */
interface AdminMenuProps {
  /** Called after choosing an entry, to close the drawer on phones. */
  readonly onNavigate?: () => void
}

/**
 * Contents of the admin drawer: title, sections and the way back to the shop.
 *
 * @param props navigation handler.
 * @returns the menu.
 */
function AdminMenu({ onNavigate }: AdminMenuProps): ReactElement {
  const { pathname } = useLocation()
  return (
    <Stack component="nav" aria-label="Store admin" sx={{ height: '100%', py: 3 }}>
      <Typography variant="overline" color="text.secondary" sx={{ px: 3 }}>
        Store admin
      </Typography>
      <List sx={{ px: 1.5, flex: 1 }}>
        {SECTIONS.map((section) => {
          const selected = pathname.startsWith(section.to)
          return (
            <ListItemButton
              key={section.to}
              component={NavLink}
              to={section.to}
              selected={selected}
              aria-current={selected ? 'page' : undefined}
              onClick={onNavigate}
              sx={{ borderRadius: 3, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: selected ? 'primary.main' : undefined }}>{section.icon}</ListItemIcon>
              <ListItemText primary={section.label} slotProps={{ primary: { sx: { fontWeight: selected ? 700 : 500 } } }} />
            </ListItemButton>
          )
        })}
      </List>
      <Divider sx={{ mx: 2 }} />
      <List sx={{ px: 1.5 }}>
        <ListItemButton component={RouterLink} to="/products" onClick={onNavigate} sx={{ borderRadius: 3 }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <ArrowBackRoundedIcon />
          </ListItemIcon>
          <ListItemText primary="Back to the shop" />
        </ListItemButton>
      </List>
    </Stack>
  )
}

/**
 * Frame of the store admin: a drawer with the sections, docked on the left on desktop and opened from a button on
 * phones, next to the open section. Saved changes are confirmed in a snackbar that sections reach through
 * {@link useAdminNotify}.
 *
 * @returns the admin layout.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function AdminLayout(): ReactElement {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const context: AdminOutletContext = { notify: setNotice }

  return (
    <Box sx={{ display: 'flex', alignItems: 'stretch', minHeight: { md: `calc(100dvh - ${String(APP_BAR_HEIGHT)}px)` } }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            position: 'sticky',
            top: APP_BAR_HEIGHT,
            height: `calc(100dvh - ${String(APP_BAR_HEIGHT)}px)`,
            boxSizing: 'border-box',
          },
        }}
      >
        <AdminMenu />
      </Drawer>

      <Drawer
        variant="temporary"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        sx={{ display: { md: 'none' } }}
        slotProps={{ paper: { sx: { width: DRAWER_WIDTH } } }}
      >
        <AdminMenu onNavigate={() => setMenuOpen(false)} />
      </Drawer>

      <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2, sm: 3, md: 5 }, py: { xs: 3, md: 5 } }}>
        <Button
          variant="outlined"
          startIcon={<MenuRoundedIcon />}
          onClick={() => setMenuOpen(true)}
          aria-label="Open admin menu"
          sx={{ display: { md: 'none' }, mb: 3 }}
        >
          Admin menu
        </Button>
        <Outlet context={context} />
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
