import type { ReactElement } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import OrderLines from '@/components/orders/order-lines'
import OrderStatusChip from '@/components/orders/order-status-chip'
import ErrorState from '@/components/ui/error-state'
import { useGetOrderQuery } from '@/services/orders'
import { errorMessage } from '@/utils/error-message'
import { formatDateTime } from '@/utils/format'
import { countOf, countUnits } from '@/utils/orders'

/** Properties of {@link OrderUnavailable}. */
interface OrderUnavailableProps {
  /** Why the order cannot be shown. */
  readonly message: string
}

/**
 * Friendly message for an order that does not exist or belongs to someone else.
 *
 * @param props why the order cannot be shown.
 * @returns the unavailable state.
 */
function OrderUnavailable({ message }: OrderUnavailableProps): ReactElement {
  return (
    <Stack data-testid="order-unavailable" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
      <Box component="img" src={fernCurl} alt="" sx={{ width: 120, opacity: 0.85 }} />
      <Typography variant="h4" component="h1">
        We cannot show this order
      </Typography>
      <Typography color="text.secondary">{message}</Typography>
    </Stack>
  )
}

/**
 * One order with its lines, read from `GET /api/orders/{order-id}`: for the customer who placed it, or an
 * administrator.
 *
 * @returns the order detail page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function OrderDetailPage(): ReactElement {
  const { orderId } = useParams()
  const id = Number(orderId)
  const validId = Number.isInteger(id) && id > 0
  const { data: order, isLoading, error, refetch } = useGetOrderQuery(id, { skip: !validId })
  const status = error && 'status' in error ? error.status : undefined

  let content: ReactElement
  if (!validId || status === 404) {
    content = <OrderUnavailable message="It does not exist, or the link is wrong." />
  } else if (status === 403) {
    content = <OrderUnavailable message={errorMessage(error, 'This order belongs to another customer.')} />
  } else if (error) {
    content = <ErrorState message={errorMessage(error, 'We could not load this order.')} onRetry={() => void refetch()} />
  } else if (isLoading || !order) {
    content = <Skeleton variant="rounded" height={280} sx={{ borderRadius: '24px' }} aria-label="Loading order" />
  } else {
    content = (
      <Card data-testid="order-detail">
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ gap: 1.5, justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 2 }}
          >
            <Box>
              <Typography variant="h4" component="h1">
                Order #{order.id}
              </Typography>
              <Typography color="text.secondary">
                {formatDateTime(order.createdAt)} · {countOf(countUnits(order), 'item')}
              </Typography>
            </Box>
            <OrderStatusChip status={order.status} />
          </Stack>
          <OrderLines order={order} />
        </CardContent>
      </Card>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Button component={RouterLink} to="/orders" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 2 }}>
        All my orders
      </Button>
      {content}
    </Container>
  )
}
