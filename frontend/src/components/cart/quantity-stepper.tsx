import type { ReactElement } from 'react'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'

/** Properties of {@link QuantityStepper}. */
interface QuantityStepperProps {
  /** Current units. */
  readonly value: number
  /** Most units allowed. */
  readonly max: number
  /** Name of what is counted, for screen readers (for example the product name). */
  readonly label: string
  /** Sets the units. */
  readonly onChange: (value: number) => void
  /** Disables both buttons. */
  readonly disabled?: boolean
}

/**
 * Minus / value / plus control for quantities between 1 and a maximum.
 *
 * @param props value, limits and change handler.
 * @returns the stepper.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function QuantityStepper({ value, max, label, onChange, disabled = false }: QuantityStepperProps): ReactElement {
  return (
    <Stack
      direction="row"
      sx={{ alignItems: 'center', border: 1, borderColor: 'divider', borderRadius: 999, width: 'fit-content' }}
    >
      <IconButton
        size="small"
        aria-label={`Decrease ${label}`}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <RemoveRoundedIcon fontSize="small" />
      </IconButton>
      <Typography
        aria-label={`Quantity of ${label}`}
        aria-live="polite"
        sx={{ minWidth: 32, textAlign: 'center', fontWeight: 600 }}
      >
        {value}
      </Typography>
      <IconButton
        size="small"
        aria-label={`Increase ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <AddRoundedIcon fontSize="small" />
      </IconButton>
    </Stack>
  )
}
