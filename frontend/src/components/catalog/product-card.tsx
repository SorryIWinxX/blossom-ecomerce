import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ProductArt from '@/components/catalog/product-art'
import StockChip from '@/components/catalog/stock-chip'
import QuickAddButton from '@/components/cart/quick-add-button'
import type { ProductResponse } from '@/payloads/responses/product'
import { formatPrice } from '@/utils/format'

/** Properties of {@link ProductCard}. */
interface ProductCardProps {
  readonly product: ProductResponse
}

/**
 * Catalog tile: picture, category, availability, name, price and a quick add button. The picture and the name link
 * to the product detail; the price row sits outside that link, so the lime button adds one unit to the cart without
 * leaving the list. The card lifts on hover.
 *
 * @param props product to show.
 * @returns the product card.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function ProductCard({ product }: ProductCardProps): ReactElement {
  return (
    <Card
      data-testid="product-card"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: 8 },
        '&:hover .product-art': { transform: 'rotate(0deg) scale(1.06)' },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/products/${String(product.id)}`}
        sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
      >
        <Box sx={{ aspectRatio: '4 / 3' }}>
          <ProductArt product={product} />
        </Box>
        <CardContent sx={{ pb: 1 }}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
            <Chip label={product.category.name} size="small" variant="outlined" />
            <StockChip stock={product.stock} />
          </Stack>
          <Typography variant="h6" component="h2" sx={{ lineHeight: 1.25 }}>
            {product.name}
          </Typography>
        </CardContent>
      </CardActionArea>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 2, pb: 2 }}>
        <Typography data-testid="product-price" sx={{ fontWeight: 700, fontSize: '1.15rem', color: 'primary.main' }}>
          {formatPrice(product.price)}
        </Typography>
        <QuickAddButton product={product} />
      </Stack>
    </Card>
  )
}
