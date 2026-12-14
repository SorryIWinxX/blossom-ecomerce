import { useState, type ReactElement } from 'react'
import Box from '@mui/material/Box'
import { brand } from '@/app/brand'
import blueFlower from '@/assets/illustrations/blue-flower.svg'
import dandelion from '@/assets/illustrations/dandelion.svg'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import hangingVine from '@/assets/illustrations/hanging-vine.svg'
import leafSmall from '@/assets/illustrations/leaf-1.png'
import magentaFlower from '@/assets/illustrations/magenta-flower.svg'
import pinkSprig from '@/assets/illustrations/pink-sprig.svg'
import type { ProductResponse } from '@/payloads/responses/product'

/** Illustration drawn for each category while products have no photo. */
const ART_BY_CATEGORY: Record<string, string> = {
  Bouquets: magentaFlower,
  'Indoor Plants': hangingVine,
  Succulents: blueFlower,
  'Dried Flowers': pinkSprig,
  Gifts: dandelion,
}

/** Properties of {@link ProductArt}. */
interface ProductArtProps {
  /** Product to picture. */
  readonly product: Pick<ProductResponse, 'id' | 'name' | 'imageUrl' | 'category'>
}

/**
 * Picture of a product: its photo when it has one and it loads, otherwise the illustration of its category over the
 * brand gradient, slightly tilted per product so a grid of the same category does not look repeated. It fills its
 * parent, which sets the size and shape.
 *
 * @param props product to picture.
 * @returns the product picture.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export default function ProductArt({ product }: ProductArtProps): ReactElement {
  // The URL whose photo failed to load; a new URL gets its own chance.
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null)

  if (product.imageUrl && product.imageUrl !== brokenUrl) {
    const url = product.imageUrl
    return (
      <Box
        component="img"
        src={url}
        alt={product.name}
        onError={() => setBrokenUrl(url)}
        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    )
  }

  const tilt = ((product.id * 37) % 31) - 15
  return (
    <Box
      role="img"
      aria-label={product.name}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        height: '100%',
        background: brand.gradient,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Box
        component="img"
        src={leafSmall}
        alt=""
        sx={{ position: 'absolute', width: '22%', right: '6%', bottom: '8%', transform: `rotate(${String(tilt * 2)}deg)` }}
      />
      <Box
        component="img"
        src={ART_BY_CATEGORY[product.category.name] ?? fernCurl}
        alt=""
        className="product-art"
        sx={{
          height: '68%',
          maxWidth: '72%',
          objectFit: 'contain',
          transform: `rotate(${String(tilt)}deg)`,
          transition: 'transform 400ms ease',
        }}
      />
    </Box>
  )
}
