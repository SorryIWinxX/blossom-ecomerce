import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { brand } from '@/app/brand'
import HeroShowcase from '@/components/home/hero-showcase'
import ServiceStatus from '@/components/home/service-status'
import BotanicalDecoration from '@/components/ui/botanical-decoration'

/**
 * Landing page: brand gradient hero with flower and leaf illustrations, the headline and calls to action beside the
 * newest products, which can go straight to the cart, then the live service status.
 *
 * @returns the home page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function HomePage(): ReactElement {
  return (
    <>
      <Box
        component="section"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background: brand.gradient,
          color: brand.white,
          borderBottomLeftRadius: { xs: 32, md: 56 },
          borderBottomRightRadius: { xs: 32, md: 56 },
          pt: { xs: 8, md: 12 },
          pb: { xs: 6, md: 10 },
        }}
      >
        <BotanicalDecoration variant="hero" />
        <Container
          maxWidth="lg"
          sx={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 580px)' },
            alignItems: 'center',
            gap: { xs: 5, md: 4 },
          }}
        >
          <Stack spacing={3} sx={{ maxWidth: 640 }}>
            <Chip
              label="Fresh flowers · Plants · Gifts"
              sx={{ alignSelf: 'flex-start', color: brand.limeLight, backgroundColor: alpha(brand.lime, 0.16) }}
            />
            <Typography variant="h2" component="h1" sx={{ color: brand.white, lineHeight: 1.05, fontSize: { xs: '2.5rem', md: '3.75rem' } }}>
              Flowers that say it <Box component="span" sx={{ color: brand.lime }}>for you</Box>
            </Typography>
            <Typography variant="h6" component="p" sx={{ color: alpha(brand.white, 0.78), fontWeight: 400 }}>
              Hand-tied bouquets, easy-care plants and thoughtful gifts, delivered with care.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Button
                component={RouterLink}
                to="/products"
                variant="contained"
                color="secondary"
                size="large"
                endIcon={<ArrowForwardRoundedIcon />}
              >
                Shop the collection
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="outlined"
                size="large"
                sx={{ color: brand.white, borderColor: alpha(brand.white, 0.5), '&:hover': { borderColor: brand.white } }}
              >
                Create an account
              </Button>
            </Stack>
          </Stack>
          <HeroShowcase />
        </Container>
      </Box>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        <ServiceStatus />
      </Container>
    </>
  )
}
