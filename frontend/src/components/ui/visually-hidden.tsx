import type { ReactElement, ReactNode } from 'react'
import Box from '@mui/material/Box'

/** Properties of {@link VisuallyHidden}. */
interface VisuallyHiddenProps {
  /** Text for assistive technology only. */
  readonly children: ReactNode
}

/**
 * Text that screen readers announce but the screen does not show, for example the purpose of an avatar button.
 * Unlike `aria-label`, it adds to the visible text instead of replacing it, so the name still contains what is
 * shown (WCAG 2.5.3, label in name).
 *
 * @param props hidden text.
 * @returns the hidden text.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function VisuallyHidden({ children }: VisuallyHiddenProps): ReactElement {
  return (
    <Box
      component="span"
      sx={{
        position: 'absolute',
        width: 1,
        height: 1,
        p: 0,
        m: '-1px',
        overflow: 'hidden',
        clip: 'rect(0 0 0 0)',
        whiteSpace: 'nowrap',
        border: 0,
      }}
    >
      {children}
    </Box>
  )
}
