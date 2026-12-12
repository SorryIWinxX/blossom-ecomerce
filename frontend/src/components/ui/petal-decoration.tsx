import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import { brand } from '@/app/brand'

/** One blurred decorative shape. */
interface Petal {
  readonly size: number
  readonly top?: string
  readonly bottom?: string
  readonly left?: string
  readonly right?: string
  readonly background: string
  readonly blur: number
  readonly opacity: number
}

/** Petals and leaves placed on the edges and cut by them, as in the brand's visual style. */
const petals: readonly Petal[] = [
  { size: 340, top: '-120px', right: '-80px', background: brand.gradientPetal, blur: 2, opacity: 0.55 },
  { size: 180, bottom: '-60px', left: '-40px', background: brand.gradientLeaf, blur: 8, opacity: 0.45 },
  { size: 120, top: '18%', left: '6%', background: brand.gradientPetal, blur: 22, opacity: 0.35 },
  { size: 90, bottom: '12%', right: '22%', background: brand.gradientLeaf, blur: 18, opacity: 0.3 },
]

/**
 * Floating, partly blurred petals for dark brand sections (hero, auth screens, footer). Purely decorative, so it is
 * hidden from assistive technologies and ignores pointer events.
 *
 * @returns the decoration layer, absolutely positioned inside its parent.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function PetalDecoration(): ReactElement {
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {petals.map((petal, index) => (
        <Box
          key={index}
          sx={{
            position: 'absolute',
            width: petal.size,
            height: petal.size,
            top: petal.top,
            bottom: petal.bottom,
            left: petal.left,
            right: petal.right,
            background: petal.background,
            // Organic petal silhouette instead of a perfect circle.
            borderRadius: '62% 38% 54% 46% / 48% 56% 44% 52%',
            filter: `blur(${String(petal.blur)}px)`,
            opacity: petal.opacity,
          }}
        />
      ))}
    </Box>
  )
}
