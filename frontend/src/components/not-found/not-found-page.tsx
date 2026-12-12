import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import BrandLogo from '@/components/ui/brand-logo'

/**
 * Friendly 404 page for unknown routes.
 *
 * @returns the not-found page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function NotFoundPage(): ReactElement {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 14 } }}>
      <Stack spacing={3} sx={{ alignItems: 'center', textAlign: 'center' }}>
        <BrandLogo kind="icon" height={56} />
        <Typography variant="h3" component="h1">
          This page wilted
        </Typography>
        <Typography color="text.secondary">The page you are looking for does not exist or was moved.</Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Back to home
        </Button>
      </Stack>
    </Container>
  )
}
