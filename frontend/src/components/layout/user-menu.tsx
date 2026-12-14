import { useState, type ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import { useAppSelector } from '@/app/hooks'
import { useSignOut } from '@/components/auth/sign-out'
import { selectCurrentUser } from '@/store/auth-slice'
import VisuallyHidden from '@/components/ui/visually-hidden'
import { initials } from '@/utils/initials'

/**
 * Account entry of the app bar: a "Sign in" button for visitors, and an avatar menu with the profile and
 * "Sign out" for signed-in users.
 *
 * @returns the user menu.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function UserMenu(): ReactElement {
  const user = useAppSelector(selectCurrentUser)
  const signOut = useSignOut()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  if (!user) {
    return (
      <Button component={RouterLink} to="/login" variant="outlined" sx={{ px: { xs: 1.5, sm: 2.5 }, flexShrink: 0 }}>
        Sign in
      </Button>
    )
  }

  const close = (): void => setAnchor(null)

  return (
    <>
      <IconButton
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ p: 0.5 }}
      >
        {/* Named by its content, "Account menu" and the initials, so the name holds what is shown. */}
        <VisuallyHidden>Account menu</VisuallyHidden>
        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.95rem' }}>
          {initials(user.fullName)}
        </Avatar>
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 220 } } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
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
        {user.role === 'CUSTOMER' && (
          <MenuItem component={RouterLink} to="/orders" onClick={close}>
            <ListItemIcon>
              <ReceiptLongRoundedIcon fontSize="small" />
            </ListItemIcon>
            My orders
          </MenuItem>
        )}
        {user.role === 'ADMIN' && (
          <MenuItem component={RouterLink} to="/admin/products" onClick={close}>
            <ListItemIcon>
              <StorefrontRoundedIcon fontSize="small" />
            </ListItemIcon>
            Store admin
          </MenuItem>
        )}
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
  )
}
