import type { ReactElement } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Divider from '@mui/material/Divider'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import AddToCart from '@/components/cart/add-to-cart'
import ProductArt from '@/components/catalog/product-art'
import StockChip from '@/components/catalog/stock-chip'
import ErrorState from '@/components/ui/error-state'
import { useGetProductQuery } from '@/services/products'
import { errorMessage } from '@/utils/error-message'
import { formatPrice } from '@/utils/format'

/** Frame shared by every state of the screen, with the picture on the left on desktop. */
const layoutSx = {
  display: 'grid',
  gap: { xs: 3, md: 6 },
  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
  alignItems: 'start',
} as const

/**
 * Friendly message for a product that does not exist or was removed.
 *
 * @returns the not-available state.
 */
function ProductNotAvailable(): ReactElement {
  return (
    <Stack data-testid="product-not-found" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 10 }}>
      <Box component="img" src={fernCurl} alt="" sx={{ width: 140, opacity: 0.85 }} />
      <Typography variant="h4" component="h1">
        This product is not available
      </Typography>
      <Typography color="text.secondary">It may have been removed from the shop, or the link is wrong.</Typography>
      <Button component={RouterLink} to="/products" variant="contained" startIcon={<ArrowBackRoundedIcon />}>
        Back to the shop
      </Button>
    </Stack>
  )
}

/**
 * Product detail: large picture, category, price, availability, add to cart and description.
 *
 * @returns the product detail page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ProductDetailPage(): ReactElement {
  const { productId } = useParams()
  const id = Number(productId)
  const validId = Number.isInteger(id) && id > 0
  const { data: product, isLoading, error, refetch } = useGetProductQuery(id, { skip: !validId })

  if (!validId || (error && 'status' in error && error.status === 404)) {
    return (
      <Container maxWidth="md">
        <ProductNotAvailable />
      </Container>
    )
  }

  let content: ReactElement
  if (error) {
    content = <ErrorState message={errorMessage(error, 'We could not load this product.')} onRetry={() => void refetch()} />
  } else if (isLoading || !product) {
    content = (
      <Box sx={layoutSx} aria-label="Loading product">
        <Skeleton variant="rounded" sx={{ aspectRatio: '1', height: 'auto', borderRadius: 8 }} />
        <Stack spacing={2}>
          <Skeleton width="30%" />
          <Skeleton width="80%" height={56} />
          <Skeleton width="25%" height={40} />
          <Skeleton height={96} />
        </Stack>
      </Box>
    )
  } else {
    content = (
      <Box sx={layoutSx}>
        <Box sx={{ aspectRatio: '1', borderRadius: { xs: 6, md: 8 }, overflow: 'hidden', boxShadow: 8 }}>
          <ProductArt product={product} />
        </Box>
        <Stack spacing={2.5} sx={{ py: { md: 2 } }} data-testid="product-detail">
          <Chip
            component={RouterLink}
            to={`/products?category=${String(product.category.id)}`}
            clickable
            label={product.category.name}
            color="secondary"
            sx={{ alignSelf: 'flex-start' }}
          />
          <Typography variant="h3" component="h1">
            {product.name}
          </Typography>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Typography sx={{ fontSize: '2rem', fontWeight: 700, color: 'primary.main' }}>
              {formatPrice(product.price)}
            </Typography>
            <StockChip stock={product.stock} />
          </Stack>
          {product.stock > 0 && (
            <Typography variant="body2" color="text.secondary">
              {product.stock} {product.stock === 1 ? 'unit' : 'units'} available
            </Typography>
          )}
          <AddToCart key={product.id} product={product} />
          <Divider />
          <Typography sx={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
            {product.description ?? 'A Blossom favourite, prepared by our florists the day it ships.'}
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Breadcrumbs sx={{ mb: { xs: 2, md: 4 } }}>
        <Link component={RouterLink} to="/products" underline="hover">
          Shop
        </Link>
        {product && (
          <Link component={RouterLink} to={`/products?category=${String(product.category.id)}`} underline="hover">
            {product.category.name}
          </Link>
        )}
        {product && <Typography color="text.primary">{product.name}</Typography>}
      </Breadcrumbs>
      {content}
    </Container>
  )
}
