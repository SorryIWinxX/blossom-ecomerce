import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** Properties of {@link PageHeading}. */
interface PageHeadingProps {
  /** Name of the section. */
  readonly title: string
  /** What the section is for. */
  readonly subtitle: string
}

/**
 * Title and description at the top of a store admin section.
 *
 * @param props title and subtitle.
 * @returns the heading.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function PageHeading({ title, subtitle }: PageHeadingProps): ReactElement {
  return (
    <Box>
      <Typography variant="h4" component="h1">
        {title}
      </Typography>
      <Typography color="text.secondary">{subtitle}</Typography>
    </Box>
  )
}
