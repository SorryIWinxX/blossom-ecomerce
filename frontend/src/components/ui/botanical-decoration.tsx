import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import { keyframes } from '@mui/material/styles'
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

/**
 * Loose leaf drifting in the air: rises, slides sideways and turns a little. The resting angle comes from the
 * `--rotate` custom property, so every leaf keeps its own tilt.
 */
const float = keyframes`
  0%, 100% { transform: translate(0, 0) rotate(var(--rotate)); }
  33% { transform: translate(6px, -12px) rotate(calc(var(--rotate) + 7deg)); }
  66% { transform: translate(-5px, -5px) rotate(calc(var(--rotate) - 5deg)); }
`

/** Plant moved by a breeze around its anchor (see {@link Placement.origin}). */
const sway = keyframes`
  0%, 100% { transform: rotate(calc(var(--rotate) - 3deg)); }
  50% { transform: rotate(calc(var(--rotate) + 3deg)); }
`

/** Animations a placement can use. */
const motions = { float, sway } as const

/** One illustration and where it sits inside its parent. */
interface Placement {
  readonly src: string
  readonly width: Length
  readonly top?: Length
  readonly bottom?: Length
  readonly left?: Length
  readonly right?: Length
  /** Resting rotation in degrees. */
  readonly rotate?: number
  readonly opacity?: Length
  /** Hidden on phones, where it would cover the content. */
  readonly desktopOnly?: boolean
  /** Movement, if any: leaves float, attached plants sway. */
  readonly motion?: keyof typeof motions
  /** Length of one movement cycle, in seconds. Different values keep the leaves out of step. */
  readonly duration?: number
  /** Delay before the movement starts, in seconds. */
  readonly delay?: number
  /** Point the plant sways around, for example `top center` for a hanging vine. */
  readonly origin?: string
}

/** Compositions, one per place they decorate. */
const placements = {
  hero: [
    { src: hangingVine, width: 104, top: -90, right: '33%', desktopOnly: true, motion: 'sway', duration: 7, origin: 'top center' },
    {
      src: magentaFlower,
      width: { xs: 170, md: 340 },
      top: { xs: -40, md: '14%' },
      right: { xs: -50, md: '7%' },
      rotate: -14,
      opacity: { xs: 0.45, md: 1 },
    },
    { src: leafLong, width: 130, top: '5%', right: '2%', rotate: -32, desktopOnly: true, motion: 'float', duration: 7 },
    {
      src: fernCurl,
      width: { xs: 150, md: 260 },
      bottom: { xs: -40, md: -60 },
      right: { xs: -30, md: '25%' },
      rotate: 18,
      opacity: { xs: 0.35, md: 0.9 },
      motion: 'sway',
      duration: 9,
      origin: 'bottom center',
    },
    { src: leafUpright, width: 90, bottom: '14%', right: '3%', rotate: 24, desktopOnly: true, motion: 'float', duration: 8, delay: -2 },
    { src: leafCrescent, width: 80, bottom: '10%', left: '44%', rotate: -30, desktopOnly: true, motion: 'float', duration: 6, delay: -4 },
  ],
  navbar: [
    { src: leafSmall, width: 64, top: 6, left: '24%', rotate: -16, opacity: 0.85, desktopOnly: true, motion: 'float', duration: 7 },
    { src: fernCurl, width: 86, top: -34, right: '27%', rotate: 200, opacity: 0.55, desktopOnly: true, motion: 'sway', duration: 9 },
    { src: leafCrescent, width: 40, bottom: -10, right: '40%', rotate: 60, opacity: 0.8, desktopOnly: true, motion: 'float', duration: 6, delay: -3 },
  ],
  auth: [
    { src: hangingVine, width: 96, top: -80, left: '14%', desktopOnly: true, motion: 'sway', duration: 7, origin: 'top center' },
    {
      src: magentaFlower,
      width: { xs: 140, md: 300 },
      bottom: { xs: -50, md: -40 },
      left: { xs: -50, md: '5%' },
      rotate: 12,
      opacity: { xs: 0.4, md: 1 },
    },
    {
      src: fernCurl,
      width: { xs: 130, md: 240 },
      top: { xs: -40, md: '8%' },
      right: { xs: -40, md: '7%' },
      rotate: -20,
      opacity: { xs: 0.35, md: 0.9 },
      motion: 'sway',
      duration: 9,
      origin: 'bottom center',
    },
    { src: leafLong, width: 120, top: '16%', left: '25%', rotate: 20, desktopOnly: true, motion: 'float', duration: 8 },
    { src: leafSmall, width: 80, top: '58%', left: '22%', rotate: -12, desktopOnly: true, motion: 'float', duration: 7, delay: -3 },
    { src: leafUpright, width: 80, bottom: '14%', right: '21%', rotate: -10, desktopOnly: true, motion: 'float', duration: 6, delay: -2 },
    { src: leafCrescent, width: 72, top: '56%', right: '5%', rotate: 30, desktopOnly: true, motion: 'float', duration: 9, delay: -5 },
  ],
} satisfies Record<string, readonly Placement[]>

/** Properties of {@link BotanicalDecoration}. */
interface BotanicalDecorationProps {
  /** Composition to draw. */
  readonly variant: keyof typeof placements
}

/**
 * Flowers and leaves from the Figma Community illustration sets, placed on the edges and cut by them, as in the
 * brand's visual style. Loose leaves drift and attached plants sway, unless the user asked for reduced motion.
 * Purely decorative: hidden from assistive technologies and ignoring pointer events, so it is rendered absolutely
 * behind the content of its (relatively positioned) parent.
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
      {(placements[variant] as readonly Placement[]).map((placement, index) => (
        <Box
          key={index}
          component="img"
          src={placement.src}
          alt=""
          sx={{
            '--rotate': `${String(placement.rotate ?? 0)}deg`,
            position: 'absolute',
            display: placement.desktopOnly ? { xs: 'none', md: 'block' } : 'block',
            width: placement.width,
            height: 'auto',
            top: placement.top,
            bottom: placement.bottom,
            left: placement.left,
            right: placement.right,
            opacity: placement.opacity ?? 1,
            transform: 'rotate(var(--rotate))',
            transformOrigin: placement.origin ?? 'center',
            animation: placement.motion
              ? `${motions[placement.motion]} ${String(placement.duration ?? 8)}s ease-in-out ${String(placement.delay ?? 0)}s infinite`
              : 'none',
            willChange: placement.motion ? 'transform' : 'auto',
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />
      ))}
    </Box>
  )
}
