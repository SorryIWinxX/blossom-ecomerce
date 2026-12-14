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

/** Custom tokens added to the MUI palette. */
declare module '@mui/material/styles' {
  interface TypeText {
    /** Colour of titles: brand navy in light mode, white in dark mode. */
    heading: string
  }
}

/** CSS variable of the heading colour, which follows the active colour scheme. */
const HEADING = 'var(--mui-palette-text-heading)'

/**
 * Blossom theme: Material Design with modern touches inspired by Material 3 Expressive.
 * It uses large rounded shapes, pill buttons, tonal lilac surfaces, violet-tinted elevation and the Outfit typeface
 * as the free alternative to Greycliff CF.
 *
 * <p>
 * It has a light and a dark colour scheme, published as CSS variables and switched with a class on `<html>`
 * (`.light` / `.dark`), so components never hard-code a colour that only works in one scheme. The dark scheme
 * builds on the brand's night and plum tones and lifts the violet to lavender to keep text contrast.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: brand.violet, light: brand.lavender, dark: '#4436A3', contrastText: brand.white },
        secondary: { main: brand.lime, light: brand.limeLight, dark: '#7A9C04', contrastText: brand.logo },
        success: { main: brand.leaf, contrastText: brand.white },
        error: { main: brand.error },
        // MUI's default orange reads at about 3:1 on white; this amber keeps "Only 3 left" and "Pending" above 4.5:1.
        warning: { main: '#A65000' },
        text: { primary: brand.text, secondary: alpha(brand.text, 0.7), heading: brand.heading },
        background: { default: brand.surface, paper: brand.white },
        divider: alpha(brand.violet, 0.12),
      },
    },
    dark: {
      palette: {
        primary: { main: brand.lavender, light: brand.lilac, dark: brand.violet, contrastText: brand.night },
        secondary: { main: brand.lime, light: brand.limeLight, dark: '#7A9C04', contrastText: brand.logo },
        success: { main: brand.limeLight, contrastText: brand.night },
        error: { main: '#EF6F6C' },
        text: { primary: '#ECEAFB', secondary: alpha('#ECEAFB', 0.7), heading: brand.white },
        background: { default: '#0B0A1C', paper: '#17152F' },
        divider: alpha(brand.lavender, 0.18),
      },
    },
  },
  shape: { borderRadius: 16 },
  shadows: Array.from({ length: 25 }, (_, level) => tintedShadow(level)) as Shadows,
  typography: {
    fontFamily: '"Outfit Variable", "Nunito Sans", system-ui, sans-serif',
    h1: { fontWeight: 700, color: HEADING, letterSpacing: '-0.03em' },
    h2: { fontWeight: 700, color: HEADING, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700, color: HEADING, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, color: HEADING },
    h5: { fontWeight: 600, color: HEADING },
    h6: { fontWeight: 600, color: HEADING },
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
    MuiButtonBase: {
      styleOverrides: {
        // MUI marks keyboard focus with a faint ripple only; a ring in the brand colour shows it on every surface.
        root: ({ theme }) => ({
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.vars.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 24,
          border: `1px solid ${alpha(brand.violet, 0.1)}`,
          transition: 'transform 200ms ease, box-shadow 200ms ease',
          ...theme.applyStyles('dark', { border: `1px solid ${alpha(brand.lavender, 0.16)}` }),
        }),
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
        root: ({ theme }) => ({
          borderRadius: 14,
          backgroundColor: theme.vars.palette.background.paper,
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: brand.lavender },
          // The floating label sits on the border, half outside the field. In dark mode the field's fill is darker
          // than dialogs and cards, so it would split the label in two shades; a see-through field keeps it whole.
          ...theme.applyStyles('dark', { backgroundColor: 'transparent' }),
        }),
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 16,
          // Dark mode's success is a light lime: white text on it falls under 3:1, the night tone reads well.
          '&.MuiAlert-filled.MuiAlert-colorSuccess': theme.applyStyles('dark', {
            backgroundColor: brand.limeLight,
            color: brand.night,
          }),
        }),
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'transparent' },
    },
  },
})
