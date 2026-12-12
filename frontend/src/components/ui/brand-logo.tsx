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
  /** Navy on light backgrounds, white on the brand gradient. The logo is always a single colour. */
  readonly tone?: 'navy' | 'white'
  /** Rendered height in pixels. */
  readonly height?: number
}

const sources = {
  wordmark: { navy: wordmarkNavy, white: wordmarkWhite },
  icon: { navy: iconNavy, white: iconWhite },
} as const

/**
 * Blossom logo following the brand rules: one colour, navy over white and white over the gradient.
 *
 * @param props logo variant, tone and height.
 * @returns the logo image.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function BrandLogo({ kind = 'wordmark', tone = 'navy', height = 28 }: BrandLogoProps): ReactElement {
  return <Box component="img" src={sources[kind][tone]} alt="Blossom" sx={{ height, width: 'auto', display: 'block' }} />
}
