import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { brand } from '@/app/brand'
import BrandLogo from '@/components/ui/brand-logo'

/** Year shown in the copyright notice. */
const CURRENT_YEAR = new Date().getFullYear()

/**
 * Footer on the brand gradient with the white wordmark, as on the closing page of the brand brief.
 *
 * @returns the application footer.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AppFooter(): ReactElement {
  return (
    <Box component="footer" sx={{ background: brand.gradient, color: brand.white, mt: 'auto', py: { xs: 5, md: 6 } }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
        >
          <BrandLogo tone="white" height={30} />
          <Typography variant="body2" sx={{ color: alpha(brand.white, 0.7) }}>
            © {CURRENT_YEAR} Blossom. Fresh flowers, plants and gifts.
          </Typography>
        </Stack>
      </Container>
    </Box>
  )
}
