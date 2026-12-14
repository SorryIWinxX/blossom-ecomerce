import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { brand } from '@/app/brand'
import ProductArt from '@/components/catalog/product-art'
import QuickAddButton from '@/components/cart/quick-add-button'
import type { ProductResponse } from '@/payloads/responses/product'
import { useSearchProductsQuery } from '@/services/products'
import { formatPrice } from '@/utils/format'
import { pickShowcase, SHOWCASE_SIZE } from '@/utils/showcase'

/** Products asked for, enough to skip sold-out ones and still find several categories. */
const FETCH_SIZE = 24

/** Width of a showcase card; on phones the row scrolls sideways. */
const CARD_WIDTH = { xs: 164, sm: 176 }

/** Frosted glass surface of the cards over the brand gradient. */
const glassSx = {
  flex: '0 0 auto',
  width: CARD_WIDTH,
  p: 1.25,
  borderRadius: 5,
  color: brand.white,
  backgroundColor: alpha(brand.white, 0.08),
  border: `1px solid ${alpha(brand.white, 0.16)}`,
  backdropFilter: 'blur(14px)',
  boxShadow: `0 18px 40px ${alpha(brand.night, 0.45)}`,
  scrollSnapAlign: 'start',
} as const

/**
 * Vertical offset of each card on wide screens, so the three cards fan out like a bouquet instead of standing in a
 * row.
 *
 * @param index position of the card.
 * @returns the CSS transform of the card from the `md` breakpoint up.
 */
const fan = (index: number): string => ['translateY(28px) rotate(-3deg)', 'translateY(-12px)', 'translateY(40px) rotate(3deg)'][index] ?? 'none'

/** Properties of {@link ShowcaseCard}. */
interface ShowcaseCardProps {
  readonly product: ProductResponse
  readonly index: number
}

/**
 * One product of the hero: picture and name linking to the detail, price in lime and the quick add button.
 *
 * @param props product and its position.
 * @returns the showcase card.
 */
function ShowcaseCard({ product, index }: ShowcaseCardProps): ReactElement {
  return (
    <Box component="li" data-testid="showcase-product" sx={{ ...glassSx, transform: { md: fan(index) } }}>
      <Box
        component={RouterLink}
        to={`/products/${String(product.id)}`}
        sx={{
          display: 'block',
          color: 'inherit',
          textDecoration: 'none',
          borderRadius: 4,
          '&:hover .product-art': { transform: 'rotate(0deg) scale(1.08)' },
          '&:focus-visible': { outline: `2px solid ${brand.limeLight}`, outlineOffset: 3 },
        }}
      >
        <Box sx={{ aspectRatio: '1', borderRadius: 4, overflow: 'hidden', border: `1px solid ${alpha(brand.white, 0.1)}` }}>
          <ProductArt product={product} />
        </Box>
        <Typography noWrap sx={{ mt: 1.25, fontWeight: 600, color: brand.white }}>
          {product.name}
        </Typography>
      </Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 0.5 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: brand.limeLight }}>{formatPrice(product.price)}</Typography>
        <QuickAddButton product={product} />
      </Stack>
    </Box>
  )
}

/**
 * Products of the hero: the newest ones in stock, from different categories, in frosted glass cards that can go to the cart from the home page.
 * They fan out beside the headline on wide screens and scroll sideways under it on phones. While loading it shows
 * placeholders of the same size; if the catalog cannot be reached it shows nothing, since the hero still links to
 * the shop.
 *
 * @returns the hero showcase.
 *
 * @author Daniel La Rotta
 * @version 2026-12-14
 * @since 1.0.0
 */
export default function HeroShowcase(): ReactElement | null {
  const { data, isLoading, isError } = useSearchProductsQuery({ page: 0, size: FETCH_SIZE, sort: 'createdAt,desc' })
  const products = pickShowcase(data?.content ?? [])

  if (isError || (!isLoading && products.length === 0)) return null

  return (
    <Box component="section" aria-labelledby="showcase-title" sx={{ minWidth: 0 }}>
      <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', mb: { xs: 1.5, md: 3 }, px: { md: 1 } }}>
        <Typography
          id="showcase-title"
          component="h2"
          sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, color: alpha(brand.white, 0.86) }}
        >
          <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: brand.lime }} />
          New in the shop
        </Typography>
        <Link component={RouterLink} to="/products" underline="hover" sx={{ color: brand.limeLight, fontWeight: 600 }}>
          See all
        </Link>
      </Stack>
      <Box
        component="ul"
        aria-busy={isLoading}
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'flex',
          gap: { xs: 1.5, md: 2 },
          justifyContent: { md: 'center' },
          overflowX: { xs: 'auto', md: 'visible' },
          scrollSnapType: 'x mandatory',
          // Snap to the padded edge, so the first card keeps the page margin.
          scrollPaddingInline: { xs: '16px', sm: '24px' },
          // Room for the shadows and the fanned cards, which overflow their row.
          pb: { xs: 2, md: 6 },
          mx: { xs: -2, sm: -3, md: 0 },
          px: { xs: 2, sm: 3, md: 0 },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {isLoading
          ? Array.from({ length: SHOWCASE_SIZE }, (_, index) => (
              <Box component="li" key={index} sx={{ ...glassSx, transform: { md: fan(index) } }}>
                <Skeleton variant="rounded" sx={{ aspectRatio: '1', height: 'auto', borderRadius: 4, bgcolor: alpha(brand.white, 0.1) }} />
                <Skeleton sx={{ mt: 1, bgcolor: alpha(brand.white, 0.1) }} />
                <Skeleton width="40%" height={44} sx={{ bgcolor: alpha(brand.white, 0.1) }} />
              </Box>
            ))
          : products.map((product, index) => <ShowcaseCard key={product.id} product={product} index={index} />)}
      </Box>
    </Box>
  )
}
