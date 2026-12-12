import '@fontsource-variable/outfit'
import { alpha, createTheme, type Shadows } from '@mui/material/styles'
import { brand } from '@/app/brand'

/**
 * Soft elevation tinted with the brand violet, used instead of Material's default grey shadows.
 *
 * @param level elevation level from 0 to 24.
 * @returns the CSS box-shadow for the level.
 */
const tintedShadow = (level: number): string => {
  if (level === 0) return 'none'
  const blur = 6 + level * 3
  const offset = Math.ceil(level * 1.2)
  return `0 ${String(offset)}px ${String(blur)}px ${alpha(brand.violet, 0.06 + level * 0.004)}, 0 1px 2px ${alpha(brand.heading, 0.06)}`
}

/**
 * Blossom theme: Material Design with modern touches inspired by Material 3 Expressive.
 * It uses large rounded shapes, pill buttons, tonal lilac surfaces, violet-tinted elevation and the Outfit typeface
 * as the free alternative to Greycliff CF.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: brand.violet, light: brand.lavender, dark: '#4436A3', contrastText: brand.white },
    secondary: { main: brand.lime, light: brand.limeLight, dark: '#7A9C04', contrastText: brand.logo },
    success: { main: brand.leaf, contrastText: brand.white },
    error: { main: brand.error },
    text: { primary: brand.text, secondary: alpha(brand.text, 0.7) },
    background: { default: brand.surface, paper: brand.white },
    divider: alpha(brand.violet, 0.12),
  },
  shape: { borderRadius: 16 },
  shadows: Array.from({ length: 25 }, (_, level) => tintedShadow(level)) as Shadows,
  typography: {
    fontFamily: '"Outfit Variable", "Nunito Sans", system-ui, sans-serif',
    h1: { fontWeight: 700, color: brand.heading, letterSpacing: '-0.03em' },
    h2: { fontWeight: 700, color: brand.heading, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700, color: brand.heading, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, color: brand.heading },
    h5: { fontWeight: 600, color: brand.heading },
    h6: { fontWeight: 600, color: brand.heading },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 22,
          transition: 'transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease',
          '&:active': { transform: 'scale(0.97)' },
        },
        sizeLarge: { paddingBlock: 12, paddingInline: 28, fontSize: '1rem' },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 24,
          border: `1px solid ${alpha(brand.violet, 0.1)}`,
          transition: 'transform 200ms ease, box-shadow 200ms ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: { rounded: { borderRadius: 24 } },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 999, fontWeight: 600 } },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', fullWidth: true },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: brand.white,
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: brand.lavender },
        },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 16 } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'transparent' },
    },
  },
})
