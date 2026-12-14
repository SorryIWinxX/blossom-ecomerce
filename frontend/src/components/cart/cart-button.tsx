import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Badge from '@mui/material/Badge'
import IconButton from '@mui/material/IconButton'
import { keyframes } from '@mui/material/styles'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import { useAppSelector } from '@/app/hooks'
import { selectCartCount } from '@/store/cart-slice'

/** Short bounce played whenever the count changes. */
const bump = keyframes`
  0% { transform: scale(1) translate(50%, -50%); }
  40% { transform: scale(1.35) translate(40%, -40%); }
  100% { transform: scale(1) translate(50%, -50%); }
`

/**
 * Cart link of the app bar, with the number of units in a badge that bounces when it changes.
 *
 * @returns the cart button.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function CartButton(): ReactElement {
  const count = useAppSelector(selectCartCount)

  return (
    <IconButton
      component={RouterLink}
      to="/cart"
      aria-label={count === 0 ? 'Cart, empty' : `Cart, ${String(count)} ${count === 1 ? 'item' : 'items'}`}
      color="primary"
    >
      <Badge
        // A new key restarts the animation on every change.
        key={count}
        badgeContent={count}
        color="secondary"
        max={99}
        data-testid="cart-count"
        sx={{
          '& .MuiBadge-badge': {
            animation: `${bump} 350ms ease`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          },
        }}
      >
        <ShoppingBagOutlinedIcon />
      </Badge>
    </IconButton>
  )
}
