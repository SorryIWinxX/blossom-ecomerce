import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import type { ResponsiveStyleValue } from '@mui/system'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import hangingVine from '@/assets/illustrations/hanging-vine.svg'
import leafCrescent from '@/assets/illustrations/leaf-4.png'
import leafLong from '@/assets/illustrations/leaf-2.png'
import leafSmall from '@/assets/illustrations/leaf-1.png'
import leafUpright from '@/assets/illustrations/leaf-5.png'
import magentaFlower from '@/assets/illustrations/magenta-flower.svg'

/** A CSS length, possibly different per breakpoint. */
type Length = ResponsiveStyleValue<number | string>

/** One illustration and where it sits inside its parent. */
interface Placement {
  readonly src: string
  readonly width: Length
  readonly top?: Length
  readonly bottom?: Length
  readonly left?: Length
  readonly right?: Length
  /** Rotation in degrees. */
  readonly rotate?: number
  readonly opacity?: Length
  /** Hidden on phones, where it would cover the content. */
  readonly desktopOnly?: boolean
}

/** Compositions, one per place they decorate. */
const placements: Record<'hero' | 'navbar', readonly Placement[]> = {
  hero: [
    { src: hangingVine, width: 104, top: -90, right: '33%', desktopOnly: true },
    {
      src: magentaFlower,
      width: { xs: 170, md: 340 },
      top: { xs: -40, md: '14%' },
      right: { xs: -50, md: '7%' },
      rotate: -14,
      opacity: { xs: 0.45, md: 1 },
    },
    { src: leafLong, width: 130, top: '5%', right: '2%', rotate: -32, desktopOnly: true },
    {
      src: fernCurl,
      width: { xs: 150, md: 260 },
      bottom: { xs: -40, md: -60 },
      right: { xs: -30, md: '25%' },
      rotate: 18,
      opacity: { xs: 0.35, md: 0.9 },
    },
    { src: leafUpright, width: 90, bottom: '14%', right: '3%', rotate: 24, desktopOnly: true },
    { src: leafCrescent, width: 80, bottom: '10%', left: '44%', rotate: -30, desktopOnly: true },
  ],
  navbar: [
    { src: leafSmall, width: 64, top: 6, left: '24%', rotate: -16, opacity: 0.85, desktopOnly: true },
    { src: fernCurl, width: 86, top: -34, right: '27%', rotate: 200, opacity: 0.55, desktopOnly: true },
    { src: leafCrescent, width: 40, bottom: -10, right: '40%', rotate: 60, opacity: 0.8, desktopOnly: true },
  ],
}

/** Properties of {@link BotanicalDecoration}. */
interface BotanicalDecorationProps {
  /** Composition to draw. */
  readonly variant: keyof typeof placements
}

/**
 * Flowers and leaves from the Figma Community illustration sets, placed on the edges and cut by them, as in the
 * brand's visual style. Purely decorative: hidden from assistive technologies and ignoring pointer events, so it
 * is rendered absolutely behind the content of its (relatively positioned) parent.
 *
 * @param props which composition to draw.
 * @returns the decoration layer.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function BotanicalDecoration({ variant }: BotanicalDecorationProps): ReactElement {
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {placements[variant].map((placement, index) => (
        <Box
          key={index}
          component="img"
          src={placement.src}
          alt=""
          loading="lazy"
          sx={{
            position: 'absolute',
            display: placement.desktopOnly ? { xs: 'none', md: 'block' } : 'block',
            width: placement.width,
            height: 'auto',
            top: placement.top,
            bottom: placement.bottom,
            left: placement.left,
            right: placement.right,
            opacity: placement.opacity ?? 1,
            transform: placement.rotate ? `rotate(${String(placement.rotate)}deg)` : undefined,
          }}
        />
      ))}
    </Box>
  )
}
