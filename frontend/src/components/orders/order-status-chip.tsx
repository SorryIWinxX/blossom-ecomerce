import type { ReactElement } from 'react'
import Chip, { type ChipProps } from '@mui/material/Chip'
import type { OrderStatus } from '@/payloads/responses/order'

/** Label and colour of each status. */
const STATUSES: Record<OrderStatus, { readonly label: string; readonly color: ChipProps['color'] }> = {
  PENDING: { label: 'Pending', color: 'warning' },
  PAID: { label: 'Paid', color: 'info' },
  SHIPPED: { label: 'Shipped', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** Properties of {@link OrderStatusChip}. */
interface OrderStatusChipProps {
  /** Status to show. */
  readonly status: OrderStatus
}

/**
 * Small chip with the status of an order.
 *
 * @param props status to show.
 * @returns the chip.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function OrderStatusChip({ status }: OrderStatusChipProps): ReactElement {
  const { label, color } = STATUSES[status]
  return <Chip label={label} color={color} size="small" variant="outlined" data-testid="order-status" />
}
