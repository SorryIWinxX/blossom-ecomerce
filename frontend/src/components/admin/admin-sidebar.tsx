import { useState, type ReactElement, type ReactNode } from 'react'
import { NavLink, Link as RouterLink, useLocation } from 'react-router'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import type { Theme } from '@mui/material/styles'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import UnfoldMoreRoundedIcon from '@mui/icons-material/UnfoldMoreRounded'
import { useAppSelector } from '@/app/hooks'
import { brand } from '@/app/brand'
import { ADMIN_SECTIONS } from '@/components/admin/admin-sections'
import { useSignOut } from '@/components/auth/sign-out'
import BrandLogo from '@/components/ui/brand-logo'
import { selectCurrentUser } from '@/store/auth-slice'
import VisuallyHidden from '@/components/ui/visually-hidden'
import { initials } from '@/utils/initials'

/**
 * Text that fades out while the sidebar narrows and back in while it widens. It stays in place and on one line, so
 * nothing jumps or wraps during the width animation; the sidebar clips what does not fit yet.
 *
 * @param collapsed whether the sidebar is collapsed.
 * @returns the style of the text.
 */
const fade = (collapsed: boolean) => (theme: Theme) =>
  ({
    opacity: collapsed ? 0 : 1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    transition: theme.transitions.create('opacity', { duration: theme.transitions.duration.shorter }),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }) as const

/**
 * Side of the square every row starts with: the logo, each entry's icon area and the avatar. Collapsed, the sidebar
 * is exactly one column of these squares, so everything lines up.
 */
const SQUARE = 40

/** Size of the entry icons, centred in their square. */
const ICON = 20

/** Space between a square and its text. */
const GAP = 12

/**
 * Shared look of the sidebar entries: compact, rounded, quiet until hovered or selected. The padding is the same
 * open or collapsed, so the icon stays centred in its square and never moves.
 */
const itemSx = {
  borderRadius: '10px',
  height: SQUARE,
  py: 0,
  px: `${String((SQUARE - ICON) / 2)}px`,
  mb: 0.25,
  color: 'text.secondary',
  '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
  '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'action.selected', color: 'text.primary' },
  '& .MuiListItemIcon-root': { minWidth: ICON + GAP, color: 'inherit' },
  '& .MuiListItemText-root': { my: 0 },
} as const

/** Properties of {@link SidebarItem}. */
interface SidebarItemProps {
  readonly to: string
  readonly label: string
  readonly icon: ReactNode
  readonly collapsed: boolean
  readonly selected?: boolean
  readonly onNavigate?: () => void
}

/**
 * One entry of the sidebar. Collapsed, it shows only the icon and names itself in a tooltip.
 *
 * @param props destination, label, icon and state.
 * @returns the entry.
 */
function SidebarItem({ to, label, icon, collapsed, selected = false, onNavigate }: SidebarItemProps): ReactElement {
  return (
    // Each entry is a list item, so the list announces how many entries it holds.
    <ListItem disablePadding sx={{ display: 'block' }}>
      <Tooltip title={collapsed ? label : ''} placement="right">
        <ListItemButton
        component={NavLink}
        to={to}
        selected={selected}
        aria-label={label}
        aria-current={selected ? 'page' : undefined}
        onClick={onNavigate}
        sx={itemSx}
      >
        <ListItemIcon>{icon}</ListItemIcon>
        <ListItemText
          aria-hidden={collapsed}
          primary={label}
          sx={fade(collapsed)}
          slotProps={{ primary: { sx: { fontSize: '0.92rem', fontWeight: selected ? 600 : 500 } } }}
        />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  )
}

/** Properties of {@link SidebarGroup}. */
interface SidebarGroupProps {
  readonly label: string
  readonly collapsed: boolean
  readonly children: ReactNode
}

/**
 * Group of entries with a small label. Collapsed, the label fades out but keeps its room, so the entries below stay
 * where they are.
 *
 * @param props label, state and entries.
 * @returns the group.
 */
function SidebarGroup({ label, collapsed, children }: SidebarGroupProps): ReactElement {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography
        component="h2"
        variant="caption"
        color="text.secondary"
        aria-hidden={collapsed}
        sx={[
          { display: 'block', height: 28, lineHeight: '28px', px: `${String((SQUARE - ICON) / 2)}px`, fontWeight: 500 },
          fade(collapsed),
        ]}
      >
        {label}
      </Typography>
      <List disablePadding>{children}</List>
    </Box>
  )
}

/** Properties of {@link AdminSidebar}. */
interface AdminSidebarProps {
  /** Shows only the icons. */
  readonly collapsed: boolean
  /** Called after choosing an entry, to close the sidebar on phones. */
  readonly onNavigate?: () => void
}

/**
 * Sidebar of the store admin, in the spirit of the shadcn/ui sidebar: the store at the top, the sections in groups
 * and the signed-in user at the bottom with their account menu.
 *
 * @param props collapsed state and navigation handler.
 * @returns the sidebar contents.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function AdminSidebar({ collapsed, onNavigate }: AdminSidebarProps): ReactElement {
  const { pathname } = useLocation()
  const user = useAppSelector(selectCurrentUser)
  const signOut = useSignOut()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const close = (): void => setAnchor(null)

  return (
    <Stack sx={{ height: '100%', p: 1, overflow: 'hidden' }}>
      {/* As tall as the page's top bar plus its panel border, so the logo sits on the bar's centre line. */}
      <Stack direction="row" sx={{ alignItems: 'center', height: 58, gap: `${String(GAP)}px`, flexShrink: 0 }}>
        <Box
          sx={{
            width: SQUARE,
            height: SQUARE,
            flexShrink: 0,
            borderRadius: '10px',
            background: brand.gradient,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <BrandLogo kind="icon" tone="white" height={22} />
        </Box>
        <Box aria-hidden={collapsed} sx={[{ minWidth: 0 }, fade(collapsed)]}>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>Blossom</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2, display: 'block' }}>
            Store admin
          </Typography>
        </Box>
      </Stack>

      <Box component="nav" aria-label="Store admin" sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', mt: 1 }}>
        <SidebarGroup label="Manage" collapsed={collapsed}>
          {ADMIN_SECTIONS.map((section) => (
            <SidebarItem
              key={section.to}
              {...section}
              collapsed={collapsed}
              selected={pathname.startsWith(section.to)}
              onNavigate={onNavigate}
            />
          ))}
        </SidebarGroup>
        <SidebarGroup label="Store" collapsed={collapsed}>
          <SidebarItem
            to="/products"
            label="View shop"
            icon={<StorefrontRoundedIcon fontSize="small" />}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        </SidebarGroup>
      </Box>

      {user && (
        <>
          <ButtonBase
            aria-haspopup="menu"
            aria-expanded={Boolean(anchor)}
            onClick={(event) => setAnchor(event.currentTarget)}
            sx={{
              borderRadius: '10px',
              p: 0,
              pr: 1,
              gap: `${String(GAP)}px`,
              justifyContent: 'flex-start',
              textAlign: 'left',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            {/* Named by its content, "Account menu" and what is shown, so speech users can say either. */}
            <VisuallyHidden>Account menu</VisuallyHidden>
            <Avatar
              variant="rounded"
              sx={{
                width: SQUARE,
                height: SQUARE,
                flexShrink: 0,
                borderRadius: '10px',
                bgcolor: 'primary.main',
                fontSize: '0.9rem',
              }}
            >
              {initials(user.fullName)}
            </Avatar>
            <Stack
              direction="row"
              aria-hidden={collapsed}
              sx={[{ flex: 1, minWidth: 0, alignItems: 'center', gap: 1 }, fade(collapsed)]}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.25 }}>
                  {user.fullName}
                </Typography>
                <Typography noWrap variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.25 }}>
                  {user.email}
                </Typography>
              </Box>
              <UnfoldMoreRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            </Stack>
          </ButtonBase>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={close}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            slotProps={{ paper: { sx: { ml: 1, minWidth: 220 } } }}
          >
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography sx={{ fontWeight: 600 }}>{user.fullName}</Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
            <Divider />
            <MenuItem component={RouterLink} to="/account" onClick={close}>
              <ListItemIcon>
                <PersonRoundedIcon fontSize="small" />
              </ListItemIcon>
              My account
            </MenuItem>
            <MenuItem
              onClick={() => {
                close()
                signOut()
              }}
            >
              <ListItemIcon>
                <LogoutRoundedIcon fontSize="small" />
              </ListItemIcon>
              Sign out
            </MenuItem>
          </Menu>
        </>
      )}
    </Stack>
  )
}
