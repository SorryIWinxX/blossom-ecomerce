import type { ReactElement, ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'

/** Properties of {@link ConfirmDialog}. */
interface ConfirmDialogProps {
  /** Question asked. */
  readonly title: string
  /** Consequences of confirming. */
  readonly children: ReactNode
  /** Label of the confirm button, naming the action. */
  readonly confirmLabel: string
  /** Shows a spinner on the confirm button while the action runs. */
  readonly loading: boolean
  /** Error of the last attempt, if it failed. */
  readonly error?: string
  /** Runs the action. */
  readonly onConfirm: () => void
  /** Closes without acting. */
  readonly onClose: () => void
}

/**
 * Asks before a destructive action and shows why it failed, if it did. It is mounted only while open, so it starts
 * clean every time.
 *
 * @param props question, labels, state and handlers.
 * @returns the confirmation dialog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ConfirmDialog({
  title,
  children,
  confirmLabel,
  loading,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps): ReactElement {
  return (
    <Dialog open onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <DialogContentText>{children}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="contained" color="error" loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
