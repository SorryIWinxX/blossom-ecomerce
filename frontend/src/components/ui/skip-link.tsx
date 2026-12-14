import type { ReactElement } from 'react'
import Link from '@mui/material/Link'

/** Id of the main region every layout gives its `<main>`, the target of {@link SkipLink}. */
export const MAIN_CONTENT_ID = 'main-content'

/**
 * "Skip to main content" link for keyboard users: the first stop of the page, hidden until focused. It moves the
 * focus to the main region without changing the URL.
 *
 * @returns the skip link.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function SkipLink(): ReactElement {
  return (
    <Link
      href={`#${MAIN_CONTENT_ID}`}
      onClick={(event) => {
        event.preventDefault()
        document.getElementById(MAIN_CONTENT_ID)?.focus()
      }}
      sx={(theme) => ({
        position: 'fixed',
        top: 12,
        left: 12,
        zIndex: theme.zIndex.tooltip + 1,
        px: 2,
        py: 1,
        borderRadius: 999,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        fontWeight: 600,
        textDecoration: 'none',
        transform: 'translateY(-200%)',
        '&:focus': { transform: 'none' },
      })}
    >
      Skip to main content
    </Link>
  )
}
