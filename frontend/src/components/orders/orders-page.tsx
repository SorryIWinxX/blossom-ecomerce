import type { ReactElement } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Pagination from '@mui/material/Pagination'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import { useAppSelector } from '@/app/hooks'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import OrderLines from '@/components/orders/order-lines'
import OrderStatusChip from '@/components/orders/order-status-chip'
import ErrorState from '@/components/ui/error-state'
import type { OrderResponse } from '@/payloads/responses/order'
import { useGetMyOrdersQuery } from '@/services/orders'
import { selectCurrentUser } from '@/store/auth-slice'
import { errorMessage } from '@/utils/error-message'
import { formatDateTime, formatPrice } from '@/utils/format'
import { countOf, countUnits } from '@/utils/orders'

/** Orders per page. */
const PAGE_SIZE = 10

/** Properties of {@link OrderCard}. */
interface OrderCardProps {
  /** Order to show. */
  readonly order: OrderResponse
}

/**
 * One order of the history: number, date, status, size and total; it opens to show its lines.
 *
 * @param props order to show.
 * @returns the order card.
 */
function OrderCard({ order }: OrderCardProps): ReactElement {
  const id = String(order.id)
  return (
    <Accordion
      disableGutters
      variant="outlined"
      data-testid="order-card"
      slotProps={{ transition: { unmountOnExit: true } }}
      sx={{
        overflow: 'hidden',
        // MUI only rounds the first and last panel of a group; these cards stand apart, so all are rounded.
        '&, &:first-of-type, &:last-of-type': { borderRadius: '16px' },
        '&::before': { display: 'none' },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreRoundedIcon />}
        id={`order-${id}-header`}
        aria-controls={`order-${id}-content`}
        sx={{ px: { xs: 2, sm: 3 }, py: 1 }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ flex: 1, gap: { xs: 1, sm: 2 }, alignItems: { sm: 'center' }, mr: 1 }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700 }}>Order #{id}</Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDateTime(order.createdAt)}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <OrderStatusChip status={order.status} />
            <Typography variant="body2" color="text.secondary">
              {countOf(countUnits(order), 'item')}
            </Typography>
            <Typography sx={{ fontWeight: 700, minWidth: 72, textAlign: 'right' }} data-testid="order-card-total">
              {formatPrice(order.total)}
            </Typography>
          </Stack>
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ px: { xs: 2, sm: 3 }, pt: 0, pb: 2 }}>
        <OrderLines order={order} />
        <Button component={RouterLink} to={`/orders/${id}`} size="small" sx={{ mt: 1.5, ml: -1 }}>
          Open order #{id}
        </Button>
      </AccordionDetails>
    </Accordion>
  )
}

/**
 * Order history of the signed-in customer, newest first and paged; the page lives in the URL. Administrators do
 * not place orders, so they get a note instead.
 *
 * @returns the orders page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function OrdersPage(): ReactElement {
  const user = useAppSelector(selectCurrentUser)
  const isAdmin = user?.role === 'ADMIN'
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)
  const { data, isLoading, isFetching, error, refetch } = useGetMyOrdersQuery(
    { page: page - 1, size: PAGE_SIZE },
    { skip: isAdmin },
  )

  let body: ReactElement
  if (isAdmin) {
    body = (
      <Alert
        severity="info"
        action={
          <Button component={RouterLink} to="/admin/products" color="inherit" size="small">
            Store admin
          </Button>
        }
      >
        Orders are placed by customers, so administrators have no order history.
      </Alert>
    )
  } else if (error) {
    body = <ErrorState message={errorMessage(error, 'We could not load your orders.')} onRetry={() => void refetch()} />
  } else if (isLoading || !data) {
    body = (
      <Stack spacing={1.5} aria-label="Loading orders">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} variant="rounded" height={76} sx={{ borderRadius: '16px' }} />
        ))}
      </Stack>
    )
  } else if (data.totalElements === 0) {
    body = (
      <Stack data-testid="orders-empty" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
        <Box component="img" src={fernCurl} alt="" sx={{ width: 120, opacity: 0.85 }} />
        <Typography variant="h5" component="h2">
          No orders yet
        </Typography>
        <Typography color="text.secondary">When you place an order, it will show up here.</Typography>
        <Button component={RouterLink} to="/products" variant="contained">
          Browse the shop
        </Button>
      </Stack>
    )
  } else if (data.content.length === 0) {
    body = (
      <Stack spacing={2} sx={{ alignItems: 'center', py: 6 }}>
        <Typography color="text.secondary">This page has no orders.</Typography>
        <Button component={RouterLink} to="/orders" variant="outlined">
          Go to the newest orders
        </Button>
      </Stack>
    )
  } else {
    body = (
      <Stack spacing={1.5} sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 150ms' }}>
        {data.content.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
        {data.totalPages > 1 && (
          <Pagination
            count={data.totalPages}
            page={page}
            onChange={(_event, next) => {
              setParams(next === 1 ? {} : { page: String(next) })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            color="primary"
            sx={{ alignSelf: 'center', pt: 2 }}
          />
        )}
      </Stack>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1">
        My orders
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {data && !isAdmin && data.totalElements > 0
          ? `${countOf(data.totalElements, 'order')}, newest first.`
          : 'Everything you ordered from Blossom.'}
      </Typography>
      {body}
    </Container>
  )
}
