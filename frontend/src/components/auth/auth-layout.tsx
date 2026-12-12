import type { ReactElement, ReactNode } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { brand } from '@/app/brand'
import BrandLogo from '@/components/ui/brand-logo'
import BotanicalDecoration from '@/components/ui/botanical-decoration'

/** Properties of {@link AuthLayout}. */
interface AuthLayoutProps {
  /** Screen title. */
  readonly title: string
  /** Short line under the title. */
  readonly subtitle: string
  /** Form and links of the screen. */
  readonly children: ReactNode
}

/**
 * Frame of the sign-in and sign-up screens: a white card floating over the brand gradient with flowers and leaves, as in the
 * brand's visual style.
 *
 * @param props title, subtitle and content.
 * @returns the auth screen frame.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps): ReactElement {
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: brand.gradient,
        borderBottomLeftRadius: { xs: 32, md: 56 },
        borderBottomRightRadius: { xs: 32, md: 56 },
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: { xs: 6, md: 10 },
        mb: { xs: 4, md: 6 },
      }}
    >
      <BotanicalDecoration variant="auth" />
      <Card sx={{ position: 'relative', width: '100%', maxWidth: 460, p: { xs: 3, sm: 5 }, boxShadow: 16 }}>
        <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center', mb: 4 }}>
          <BrandLogo kind="icon" height={44} />
          <Typography variant="h4" component="h1">
            {title}
          </Typography>
          <Typography color="text.secondary">{subtitle}</Typography>
        </Stack>
        {children}
      </Card>
    </Box>
  )
}
