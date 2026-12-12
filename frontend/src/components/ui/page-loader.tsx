import type { ReactElement } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

/**
 * Centred spinner shown while a lazily loaded screen downloads.
 *
 * @returns the loader.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function PageLoader(): ReactElement {
  return (
    <Box role="status" aria-label="Loading page" sx={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <CircularProgress />
    </Box>
  )
}
