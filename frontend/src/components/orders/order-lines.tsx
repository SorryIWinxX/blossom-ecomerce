import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ProductArt from '@/components/catalog/product-art'
import type { OrderResponse } from '@/payloads/responses/order'
import { formatPrice } from '@/utils/format'

/** Properties of {@link OrderLines}. */
interface OrderLinesProps {
  /** Order whose lines are listed. */
  readonly order: OrderResponse
}

/**
 * Lines of an order with the prices charged, followed by the total.
 *
 * @param props order to list.
 * @returns the lines and the total.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function OrderLines({ order }: OrderLinesProps): ReactElement {
  return (
    <Stack divider={<Divider flexItem />}>
      {order.items.map((item) => (
        <Stack
          key={item.productId}
          direction="row"
          spacing={2}
          data-testid="order-line"
          sx={{ alignItems: 'center', py: 1.5 }}
        >
          {/* The name next to it already says what it is, so screen readers skip the picture. */}
          <Box aria-hidden sx={{ width: 56, height: 56, flexShrink: 0, borderRadius: '14px', overflow: 'hidden' }}>
            <ProductArt
              product={{ id: item.productId, name: item.productName, imageUrl: item.imageUrl, category: item.category }}
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Link
              component={RouterLink}
              to={`/products/${String(item.productId)}`}
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              {item.productName}
            </Link>
            <Typography variant="body2" color="text.secondary">
              {item.quantity} × {formatPrice(item.unitPrice)}
            </Typography>
          </Box>
          <Typography sx={{ fontWeight: 600 }} data-testid="order-line-subtotal">
            {formatPrice(item.subtotal)}
          </Typography>
        </Stack>
      ))}
      <Stack direction="row" sx={{ justifyContent: 'space-between', pt: 2 }}>
        <Typography sx={{ fontWeight: 700 }}>Total</Typography>
        <Typography sx={{ fontWeight: 700 }} data-testid="order-total">
          {formatPrice(order.total)}
        </Typography>
      </Stack>
    </Stack>
  )
}
