import type { ReactElement } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

/** Properties of {@link ErrorState}. */
interface ErrorStateProps {
  /** Message shown to the user. */
  readonly message: string
  /** Retries the failed request; the retry button is hidden when absent. */
  readonly onRetry?: () => void
}

/**
 * Inline error with an optional retry action, shared by every screen that loads data.
 *
 * @param props message and retry callback.
 * @returns the error alert.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ErrorState({ message, onRetry }: ErrorStateProps): ReactElement {
  return (
    <Alert
      severity="error"
      variant="outlined"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Try again
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  )
}
