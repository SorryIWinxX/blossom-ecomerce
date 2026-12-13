import type { ReactElement } from 'react'
import Chip from '@mui/material/Chip'

/** Stock at or below which the "only N left" warning shows. */
export const LOW_STOCK = 10

/** Properties of {@link StockChip}. */
interface StockChipProps {
  /** Units available. */
  readonly stock: number
}

/**
 * Availability of a product: out of stock, only a few left, or in stock.
 *
 * @param props units available.
 * @returns the availability chip.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function StockChip({ stock }: StockChipProps): ReactElement {
  if (stock === 0) return <Chip label="Out of stock" size="small" color="error" variant="outlined" />
  if (stock <= LOW_STOCK) return <Chip label={`Only ${String(stock)} left`} size="small" color="warning" variant="outlined" />
  return <Chip label="In stock" size="small" color="success" variant="outlined" />
}
