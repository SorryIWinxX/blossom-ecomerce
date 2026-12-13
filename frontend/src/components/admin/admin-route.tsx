import type { ReactElement } from 'react'
import { Outlet, Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useAppSelector } from '@/app/hooks'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import { selectCurrentUser } from '@/store/auth-slice'

/**
 * Guards the administration routes nested under it. It sits inside the private route, so there is always a session
 * here; customers get a friendly explanation instead of the screen. The backend checks the role on every call too.
 *
 * @returns the nested route, or the "admins only" message.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AdminRoute(): ReactElement {
  const user = useAppSelector(selectCurrentUser)

  if (user?.role === 'ADMIN') return <Outlet />
  return (
    <Container maxWidth="sm">
      <Stack data-testid="admin-only" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 10 }}>
        <Box component="img" src={fernCurl} alt="" sx={{ width: 120, opacity: 0.85 }} />
        <Typography variant="h4" component="h1">
          Admins only
        </Typography>
        <Typography color="text.secondary">This area is for the store administrators.</Typography>
        <Button component={RouterLink} to="/products" variant="contained">
          Go to the shop
        </Button>
      </Stack>
    </Container>
  )
}
