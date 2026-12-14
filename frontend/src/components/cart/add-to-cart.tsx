import { useState, type ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddShoppingCartRoundedIcon from '@mui/icons-material/AddShoppingCartRounded'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import QuantityStepper from '@/components/cart/quantity-stepper'
import type { ProductResponse } from '@/payloads/responses/product'
import { itemAdded, MAX_QUANTITY, selectCartQuantityOf } from '@/store/cart-slice'

/** Properties of {@link AddToCart}. */
interface AddToCartProps {
  /** Product to add. */
  readonly product: ProductResponse
}

/**
 * Quantity picker and "Add to cart" button of the product detail. It never offers more units than are left once
 * the ones already in the cart are counted, and confirms each addition with a link to the cart.
 *
 * @param props product to add.
 * @returns the add-to-cart controls.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function AddToCart({ product }: AddToCartProps): ReactElement {
  const dispatch = useAppDispatch()
  const inCart = useAppSelector((state) => selectCartQuantityOf(state, product.id))
  const available = Math.max(0, Math.min(product.stock, MAX_QUANTITY) - inCart)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const chosen = Math.min(quantity, Math.max(available, 1))

  if (product.stock === 0) {
    return (
      <Button variant="contained" size="large" disabled sx={{ alignSelf: 'flex-start' }}>
        Out of stock
      </Button>
    )
  }

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1.5 }}>
        <QuantityStepper
          value={chosen}
          max={Math.max(available, 1)}
          label={product.name}
          onChange={setQuantity}
          disabled={available === 0}
        />
        <Button
          variant="contained"
          color="secondary"
          size="large"
          startIcon={<AddShoppingCartRoundedIcon />}
          disabled={available === 0}
          onClick={() => {
            dispatch(itemAdded({ product, quantity: chosen }))
            setQuantity(1)
            setAdded(true)
          }}
        >
          Add to cart
        </Button>
      </Stack>
      {inCart > 0 && (
        <Typography variant="body2" color="text.secondary" data-testid="in-cart">
          {inCart} in your cart{available === 0 ? ', which is all we have' : ''}.
        </Typography>
      )}
      <Snackbar
        open={added}
        autoHideDuration={4000}
        onClose={() => setAdded(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setAdded(false)}
          action={
            <Button component={RouterLink} to="/cart" color="inherit" size="small">
              View cart
            </Button>
          }
        >
          Added to your cart.
        </Alert>
      </Snackbar>
    </Stack>
  )
}
