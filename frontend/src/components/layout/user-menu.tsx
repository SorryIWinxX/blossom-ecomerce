import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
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
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { api } from '@/services/api'
import { selectCurrentUser, signedOut } from '@/store/auth-slice'
import { initials } from '@/utils/initials'

/**
 * Account entry of the app bar: a "Sign in" button for visitors, and an avatar menu with the profile and
 * "Sign out" for signed-in users.
 *
 * @returns the user menu.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function UserMenu(): ReactElement {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector(selectCurrentUser)
  const location = useLocation()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  // Set while leaving the current page to sign out; see signOut.
  const signingOut = useRef(false)

  const finishSignOut = useCallback((): void => {
    dispatch(signedOut())
    // Drop cached data of the previous user.
    dispatch(api.util.resetApiState())
  }, [dispatch])

  // Effects run after the new page is committed, so the private page (and its guard) is already gone here.
  useEffect(() => {
    if (signingOut.current && location.pathname === '/') {
      signingOut.current = false
      finishSignOut()
    }
  }, [location.pathname, finishSignOut])

  if (!user) {
    return (
      <Button component={RouterLink} to="/login" variant="outlined">
        Sign in
      </Button>
    )
  }

  const close = (): void => setAnchor(null)

  /**
   * Signs out and goes home. Closing the session while a private page is still rendered would make its guard
   * redirect to the login screen, so away from home the session is closed only once home is shown.
   */
  const signOut = (): void => {
    close()
    if (location.pathname === '/') {
      finishSignOut()
      return
    }
    signingOut.current = true
    void navigate('/', { replace: true })
  }

  return (
    <>
      <IconButton
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ p: 0.5 }}
      >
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
        {user.role === 'ADMIN' && (
          <MenuItem component={RouterLink} to="/admin/products" onClick={close}>
            <ListItemIcon>
              <StorefrontRoundedIcon fontSize="small" />
            </ListItemIcon>
            Store admin
          </MenuItem>
        )}
        <MenuItem onClick={signOut}>
          <ListItemIcon>
            <LogoutRoundedIcon fontSize="small" />
          </ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>
    </>
  )
}
