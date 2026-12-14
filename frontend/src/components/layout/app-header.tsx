import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import CartButton from '@/components/cart/cart-button'
import ColorModeToggle from '@/components/layout/color-mode-toggle'
import UserMenu from '@/components/layout/user-menu'
import BotanicalDecoration from '@/components/ui/botanical-decoration'
import BrandLogo from '@/components/ui/brand-logo'

/**
 * Sticky "glass" app bar: translucent white with a backdrop blur, so content and colour show through while
 * scrolling. It holds the logo, the shop link, the colour mode switch and the {@link UserMenu}, over a
 * few leaves.
 *
 * @returns the application header.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AppHeader(): ReactElement {
  return (
    <AppBar
      position="sticky"
      sx={(theme) => ({
        backgroundColor: theme.alpha((theme.vars ?? theme).palette.background.paper, 0.72),
        backdropFilter: 'saturate(180%) blur(12px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
      })}
    >
      <BotanicalDecoration variant="navbar" />
      <Container maxWidth="lg" sx={{ position: 'relative' }}>
        <Toolbar disableGutters sx={{ gap: 2, minHeight: { xs: 64, md: 72 } }}>
          <Link component={RouterLink} to="/" aria-label="Blossom home" sx={{ display: 'flex' }}>
            <BrandLogo height={26} />
          </Link>
          <Stack direction="row" spacing={1} sx={{ ml: 'auto', alignItems: 'center' }}>
            <Button component={RouterLink} to="/products" color="primary">
              Shop
            </Button>
            <ColorModeToggle />
            <CartButton />
            <UserMenu />
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
