import { useEffect, useState, type ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Badge from '@mui/material/Badge'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Portal from '@mui/material/Portal'
import Snackbar from '@mui/material/Snackbar'
import Tooltip from '@mui/material/Tooltip'
import AddShoppingCartRoundedIcon from '@mui/icons-material/AddShoppingCartRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import type { ProductResponse } from '@/payloads/responses/product'
import { itemAdded, MAX_QUANTITY, selectCartQuantityOf } from '@/store/cart-slice'

/** Time the button shows the check mark after an addition, in milliseconds. */
const CONFIRMATION_MS = 1500

/** Properties of {@link QuickAddButton}. */
interface QuickAddButtonProps {
  /** Product to add. */
  readonly product: ProductResponse
}

/**
 * Round button in the brand lime that puts one unit of a product in the cart without leaving the list. It shows how
 * many units are already in the cart, turns into a check mark for a moment after each addition, and confirms it with
 * a link to the cart. It is disabled when the product is sold out or every unit left is already in the cart.
 *
 * @param props product to add.
 * @returns the quick add button.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function QuickAddButton({ product }: QuickAddButtonProps): ReactElement {
  const dispatch = useAppDispatch()
  const inCart = useAppSelector((state) => selectCartQuantityOf(state, product.id))
  const available = Math.max(0, Math.min(product.stock, MAX_QUANTITY) - inCart)
  const [confirming, setConfirming] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!confirming) return undefined
    const timer = setTimeout(() => setConfirming(false), CONFIRMATION_MS)
    return () => clearTimeout(timer)
  }, [confirming])

  // The name carries the count the badge shows, so what is seen is also what is announced (WCAG 2.5.3).
  const inCartNote = inCart > 0 ? `, ${String(inCart)} in your cart` : ''
  let hint = `Add ${product.name} to cart${inCartNote}`
  if (product.stock === 0) hint = `${product.name} is out of stock${inCartNote}`
  else if (available === 0) hint = `All ${String(inCart)} ${product.name} left are in your cart`

  return (
    <>
      <Tooltip title={hint}>
        {/* A disabled button fires no events, so the span keeps the tooltip working. */}
        <span>
          <IconButton
            aria-label={hint}
            data-testid="quick-add"
            disabled={available === 0}
            onClick={() => {
              dispatch(itemAdded({ product, quantity: 1 }))
              setConfirming(true)
              setAdded(true)
            }}
            sx={{
              width: 44,
              height: 44,
              color: 'secondary.contrastText',
              backgroundColor: 'secondary.main',
              transition: 'transform 160ms ease, background-color 160ms ease',
              '&:hover': { backgroundColor: 'secondary.light' },
              '&:active': { transform: 'scale(0.92)' },
              '&.Mui-disabled': { backgroundColor: 'action.disabledBackground' },
            }}
          >
            <Badge
              badgeContent={inCart}
              color="primary"
              data-testid="quick-add-count"
              sx={{ '& .MuiBadge-badge': { top: -6, right: -8 } }}
            >
              {confirming ? <CheckRoundedIcon fontSize="small" /> : <AddShoppingCartRoundedIcon fontSize="small" />}
            </Badge>
          </IconButton>
        </span>
      </Tooltip>
      {/* Cards lift with a transform, which would pin a fixed snackbar to the card: render it on the body. */}
      <Portal>
        <Snackbar
          open={added}
          autoHideDuration={4000}
          // Adding another product is a click elsewhere too: only the timer and the close button hide the message.
          onClose={(_event, reason) => {
            if (reason !== 'clickaway') setAdded(false)
          }}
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
            {product.name} added to your cart.
          </Alert>
        </Snackbar>
      </Portal>
    </>
  )
}
