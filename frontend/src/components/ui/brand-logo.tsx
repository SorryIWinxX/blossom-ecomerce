import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import iconNavy from '@/assets/brand/blossom-icon-navy.svg'
import iconWhite from '@/assets/brand/blossom-icon-white.svg'
import wordmarkNavy from '@/assets/brand/blossom-wordmark-navy.svg'
import wordmarkWhite from '@/assets/brand/blossom-wordmark-white.svg'

/** Properties of {@link BrandLogo}. */
interface BrandLogoProps {
  /** Wordmark ("blossom") or the flower icon alone. */
  readonly kind?: 'wordmark' | 'icon'
  /**
   * Navy on light backgrounds, white on the brand gradient, or `auto` to follow the colour scheme (navy in light
   * mode, white in dark mode). The logo is always a single colour.
   */
  readonly tone?: 'navy' | 'white' | 'auto'
  /** Rendered height in pixels. */
  readonly height?: number
}

const sources = {
  wordmark: { navy: wordmarkNavy, white: wordmarkWhite },
  icon: { navy: iconNavy, white: iconWhite },
} as const

/**
 * Blossom logo following the brand rules: one colour, navy over white and white over the gradient or dark
 * surfaces. The `auto` tone renders both images and lets CSS show the one of the active scheme, so switching
 * schemes never flashes the wrong logo.
 *
 * @param props logo variant, tone and height.
 * @returns the logo image.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function BrandLogo({ kind = 'wordmark', tone = 'auto', height = 28 }: BrandLogoProps): ReactElement {
  if (tone !== 'auto') {
    return <Box component="img" src={sources[kind][tone]} alt="Blossom" sx={{ height, width: 'auto', display: 'block' }} />
  }
  // One wrapper, so layouts that space their children (Stack) see a single element.
  return (
    <Box component="span" sx={{ display: 'block', lineHeight: 0 }}>
      <Box
        component="img"
        src={sources[kind].navy}
        alt="Blossom"
        sx={(theme) => ({ height, width: 'auto', display: 'block', ...theme.applyStyles('dark', { display: 'none' }) })}
      />
      <Box
        component="img"
        src={sources[kind].white}
        alt="Blossom"
        sx={(theme) => ({ height, width: 'auto', display: 'none', ...theme.applyStyles('dark', { display: 'block' }) })}
      />
    </Box>
  )
}
