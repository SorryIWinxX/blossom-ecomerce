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
import type { ProductResponse } from '@/payloads/responses/product'
import { formatPrice } from '@/utils/format'

/** Properties of {@link ProductCard}. */
interface ProductCardProps {
  readonly product: ProductResponse
}

/**
 * Catalog tile: picture, category, name, price and availability. The whole card links to the product detail and
 * lifts on hover.
 *
 * @param props product to show.
 * @returns the product card.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ProductCard({ product }: ProductCardProps): ReactElement {
  return (
    <Card
      data-testid="product-card"
      sx={{
        height: '100%',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: 8 },
        '&:hover .product-art': { transform: 'rotate(0deg) scale(1.06)' },
      }}
    >
      <CardActionArea component={RouterLink} to={`/products/${String(product.id)}`} sx={{ height: '100%' }}>
        <Box sx={{ aspectRatio: '4 / 3' }}>
          <ProductArt product={product} />
        </Box>
        <CardContent>
          <Chip label={product.category.name} size="small" variant="outlined" sx={{ mb: 1 }} />
          <Typography variant="h6" component="h2" sx={{ lineHeight: 1.25, mb: 1.5 }}>
            {product.name}
          </Typography>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography data-testid="product-price" sx={{ fontWeight: 700, fontSize: '1.15rem', color: 'primary.main' }}>
              {formatPrice(product.price)}
            </Typography>
            <StockChip stock={product.stock} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
