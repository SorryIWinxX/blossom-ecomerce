import { useState, type ReactElement } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import type { AuthRedirectState } from '@/components/auth/redirect-target'
import QuantityStepper from '@/components/cart/quantity-stepper'
import ProductArt from '@/components/catalog/product-art'
import type { OrderResponse } from '@/payloads/responses/order'
import { usePlaceOrderMutation } from '@/services/orders'
import { selectCurrentUser } from '@/store/auth-slice'
import {
  cartCleared,
  itemRemoved,
  MAX_QUANTITY,
  quantityChanged,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
} from '@/store/cart-slice'
import { errorMessage } from '@/utils/error-message'
import { formatPrice } from '@/utils/format'
import { countOf, countUnits } from '@/utils/orders'

/** Properties of {@link OrderPlaced}. */
interface OrderPlacedProps {
  /** Order just placed. */
  readonly order: OrderResponse
}

/**
 * Confirmation shown once the order is placed.
 *
 * @param props placed order.
 * @returns the confirmation.
 */
function OrderPlaced({ order }: OrderPlacedProps): ReactElement {
  const units = countUnits(order)
  return (
    <Stack data-testid="order-placed" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
      <CheckCircleRoundedIcon color="success" sx={{ fontSize: 72 }} />
      <Typography variant="h4" component="h1">
        Thank you for your order!
      </Typography>
      <Typography color="text.secondary">
        Order #{order.id} · {countOf(units, 'item')} · {formatPrice(order.total)}
      </Typography>
      <Typography color="text.secondary">We will prepare your flowers and let you know when they ship.</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <Button component={RouterLink} to={`/orders/${String(order.id)}`} variant="contained">
          View order
        </Button>
        <Button component={RouterLink} to="/products" variant="outlined">
          Keep shopping
        </Button>
      </Stack>
    </Stack>
  )
}

/**
 * Shopping cart: change quantities, remove products and place the order. Anyone can fill the cart; placing the
 * order asks visitors to sign in and brings them back here. Prices shown are those seen when adding; the order
 * charges the current catalog price and reports any product that ran out meanwhile.
 *
 * @returns the cart page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function CartPage(): ReactElement {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const items = useAppSelector(selectCartItems)
  const count = useAppSelector(selectCartCount)
  const total = useAppSelector(selectCartTotal)
  const user = useAppSelector(selectCurrentUser)
  const [placeOrder, { isLoading, error, reset }] = usePlaceOrderMutation()
  const [placed, setPlaced] = useState<OrderResponse | null>(null)

  if (placed) {
    return (
      <Container maxWidth="sm">
        <OrderPlaced order={placed} />
      </Container>
    )
  }

  if (items.length === 0) {
    return (
      <Container maxWidth="sm">
        <Stack data-testid="cart-empty" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 10 }}>
          <Box component="img" src={fernCurl} alt="" sx={{ width: 120, opacity: 0.85 }} />
          <Typography variant="h4" component="h1">
            Your cart is empty
          </Typography>
          <Typography color="text.secondary">Fresh flowers are one click away.</Typography>
          <Button component={RouterLink} to="/products" variant="contained">
            Browse the shop
          </Button>
        </Stack>
      </Container>
    )
  }

  const checkout = async (): Promise<void> => {
    if (!user) {
      const state: AuthRedirectState = { from: location }
      void navigate('/login', { state })
      return
    }
    try {
      const order = await placeOrder({
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      }).unwrap()
      dispatch(cartCleared())
      setPlaced(order)
    } catch {
      // The mutation state already holds the error shown in the summary.
    }
  }

  const isAdmin = user?.role === 'ADMIN'

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h3" component="h1" sx={{ mb: 4 }}>
        Your cart
      </Typography>
      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '1fr 340px' }, alignItems: 'start' }}>
        <Card component="section" aria-label="Products in your cart">
          {items.map((item, index) => (
            <Box key={item.productId}>
              {index > 0 && <Divider />}
              <Stack
                data-testid="cart-line"
                direction="row"
                spacing={2}
                sx={{ p: { xs: 2, sm: 2.5 }, alignItems: { sm: 'center' } }}
              >
                <Box sx={{ width: { xs: 72, sm: 96 }, flexShrink: 0, aspectRatio: '1', borderRadius: 4, overflow: 'hidden' }}>
                  <ProductArt product={{ id: item.productId, name: item.name, imageUrl: item.imageUrl, category: item.category }} />
                </Box>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={{ xs: 1.5, sm: 2 }}
                  sx={{ flex: 1, minWidth: 0, alignItems: { sm: 'center' } }}
                >
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Link
                      component={RouterLink}
                      to={`/products/${String(item.productId)}`}
                      underline="hover"
                      sx={{ fontWeight: 700, fontSize: '1.05rem' }}
                    >
                      {item.name}
                    </Link>
                    <Typography variant="body2" color="text.secondary">
                      {item.category.name} · {formatPrice(item.price)} each
                    </Typography>
                  </Box>
                  <QuantityStepper
                    value={item.quantity}
                    max={Math.min(item.stock, MAX_QUANTITY)}
                    label={item.name}
                    onChange={(quantity) => {
                      reset()
                      dispatch(quantityChanged({ productId: item.productId, quantity }))
                    }}
                  />
                  <Typography data-testid="cart-line-subtotal" sx={{ fontWeight: 700, minWidth: 88, textAlign: { sm: 'right' } }}>
                    {formatPrice((Math.round(item.price * 100) * item.quantity) / 100)}
                  </Typography>
                </Stack>
                <IconButton
                  aria-label={`Remove ${item.name}`}
                  onClick={() => {
                    reset()
                    dispatch(itemRemoved(item.productId))
                  }}
                  sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
                >
                  <DeleteOutlineRoundedIcon />
                </IconButton>
              </Stack>
            </Box>
          ))}
        </Card>

        <Card component="section" aria-label="Order summary" sx={{ position: { md: 'sticky' }, top: 96 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h6" component="h2">
                Summary
              </Typography>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography color="text.secondary">
                  {count} {count === 1 ? 'item' : 'items'}
                </Typography>
                <Typography color="text.secondary">Free delivery</Typography>
              </Stack>
              <Divider />
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                <Typography data-testid="cart-total" sx={{ fontWeight: 700, fontSize: '1.6rem', color: 'primary.main' }}>
                  {formatPrice(total)}
                </Typography>
              </Stack>
              {error && <Alert severity="error">{errorMessage(error, 'We could not place your order. Please try again.')}</Alert>}
              {isAdmin && <Alert severity="info">Administrators cannot place orders. Sign in as a customer to buy.</Alert>}
              <Button
                variant="contained"
                color="secondary"
                size="large"
                loading={isLoading}
                disabled={isAdmin}
                onClick={() => void checkout()}
              >
                {user ? 'Place order' : 'Sign in to place your order'}
              </Button>
              <Button component={RouterLink} to="/products">
                Keep shopping
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}
